"use strict";

const { onSchedule } = require("firebase-functions/v2/scheduler");
const { onValueCreated } = require("firebase-functions/v2/database");
const { initializeApp } = require("firebase-admin/app");
const { getDatabase } = require("firebase-admin/database");
const { logger } = require("firebase-functions");

initializeApp({
  databaseURL: "https://project-76067-default-rtdb.firebaseio.com"
});

const db = getDatabase();
const INACTIVE_LIMIT_MS = 60 * 60 * 1000;
const TOURNAMENT_INITIAL_GRACE_MS = 60 * 60 * 1000;
const TOURNAMENT_FINAL_GRACE_MS = 24 * 60 * 60 * 1000;

function isOrdinaryRoom(room) {
  return !!room && !room.tournamentId && room.type !== "tournament";
}

const PUSH_ID_ALPHABET = "-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz";
function pushIdCreatedAt(roomId) {
  // Firebase push IDs encode their creation time in the first 8 characters.
  if (typeof roomId !== "string" || roomId.length < 8) return 0;
  let value = 0n;
  for (const char of roomId.slice(0, 8)) {
    const digit = PUSH_ID_ALPHABET.indexOf(char);
    if (digit < 0) return 0;
    value = (value << 6n) + BigInt(digit);
  }
  const timestamp = Number(value);
  return Number.isSafeInteger(timestamp) && timestamp > 0 ? timestamp : 0;
}
function roomLastActivity(room, roomId) {
  return Number(room && room.lastActivityAt) ||
    Number(room && room.createdAt) ||
    Number(room && room.updatedAt) ||
    pushIdCreatedAt(roomId) ||
    0;
}

async function clearExpiredRoomIndexes(roomId, room) {
  const memberUids = new Set([
    ...Object.keys(room.players || {}),
    room.hostUid
  ].filter(Boolean));

  const updates = {
    ["mp_room_predictions/" + roomId]: null
  };

  for (const uid of memberUids) {
    updates["mp_users/" + uid + "/activeRooms/" + roomId] = null;
  }

  const cleanupTasks = [db.ref().update(updates)];

  if (room.code) {
    const codePath = "mp_room_codes/" + String(room.code);
    // Conditional transaction prevents deleting a code that has been reassigned.
    cleanupTasks.push(
      db.ref(codePath).transaction(
        current => current === roomId ? null : undefined,
        undefined,
        false
      )
    );
  }

  const indexResults = await Promise.allSettled(cleanupTasks);
  indexResults.forEach(result => {
    if (result.status === "rejected") {
      logger.warn("A secondary room index could not be cleared", {
        roomId,
        error: String(result.reason)
      });
    }
  });

  // Clear activeRoomId only when it still points at the room being deleted.
  const activeRoomResults = await Promise.allSettled(
    [...memberUids].map(uid =>
      db.ref("mp_users/" + uid + "/activeRoomId").transaction(
        current => current === roomId ? null : undefined,
        undefined,
        false
      )
    )
  );

  activeRoomResults.forEach((result, index) => {
    if (result.status === "rejected") {
      logger.warn("Could not clear stale activeRoomId", {
        roomId,
        uid: [...memberUids][index],
        error: String(result.reason)
      });
    }
  });
}

async function expireRoomIfStillInactive(roomId, now) {
  const roomRef = db.ref("mp_rooms/" + roomId);
  let deletedRoom = null;

  const transaction = await roomRef.transaction(current => {
    deletedRoom = null;
    if (!isOrdinaryRoom(current)) return;
    let lastActivity = roomLastActivity(current, roomId);
    // Very old/nonstandard room records may have no timestamp fields. Give
    // those records one deterministic hour from first discovery rather than
    // silently exempting them from cleanup or deleting them without warning.
    if (!lastActivity) {
      current.lastActivityAt = now;
      return current;
    }
    if (now - lastActivity < INACTIVE_LIMIT_MS) return;
    deletedRoom = current;
    return null;
  }, undefined, false);

  if (!transaction.committed || !deletedRoom) return false;

  try {
    await clearExpiredRoomIndexes(roomId, deletedRoom);
  } catch (error) {
    // The room itself is already expired and deleted. Log index cleanup errors
    // so they can be investigated without resurrecting the room.
    logger.error("Expired room was deleted but one or more indexes need cleanup", {
      roomId,
      error: String(error)
    });
  }

  return true;
}

async function notifyTournamentPlayers(tournamentId, tournament, now, message) {
  const players = Object.values((tournament && tournament.players) || {});
  await Promise.allSettled(players.filter(player => player && player.uid).map(player =>
    db.ref("mp_notifications/" + player.uid).push({
      type: "tournament_reminder",
      text: message,
      data: { tournamentId },
      from: "system",
      fromName: "Elite Scholar Institute",
      createdAt: now,
      read: false
    })
  ));
}

// A registration tournament gets one hour after its scheduled start to begin.
// If it is still unstarted, it receives one final 24-hour period. The final
// deadline is absolute and is enforced by this scheduled server function even
// when every participant is online or every device is closed.
async function expireUnstartedTournamentIfNeeded(tournamentId, now) {
  const tournamentRef = db.ref("mp_tournaments/" + tournamentId);
  let prior = null;
  let action = null;

  const transaction = await tournamentRef.transaction(current => {
    prior = null;
    action = null;
    if (!current || current.status !== "registration") return;

    const scheduledStart = Number(current.scheduledStart);
    if (!Number.isFinite(scheduledStart) || scheduledStart <= 0) return;

    prior = current;
    let finalGraceStartedAt = Number(current.finalGraceStartedAt) || 0;
    let finalDeleteAt = Number(current.finalDeleteAt) || 0;

    // Migrate records created by the previous lifecycle. Older clients moved
    // scheduledStart forward by 24 hours and stored graceAppliedAt; the earlier
    // server function also stored previousScheduledStart. Recover the original
    // start anchor and normalize it to the same fixed 1-hour + 24-hour policy.
    // The transaction persists this once, so repeated sweeps never extend it.
    if (!finalGraceStartedAt && current.graceUsed === true) {
      const originalStart = Number(current.previousScheduledStart) ||
        Number(current.graceAppliedAt) || scheduledStart;
      finalGraceStartedAt = originalStart + TOURNAMENT_INITIAL_GRACE_MS;
      finalDeleteAt = finalDeleteAt || finalGraceStartedAt + TOURNAMENT_FINAL_GRACE_MS;
    }

    // New lifecycle: scheduled time + 1 hour, then one final 24-hour period.
    if (!finalGraceStartedAt) {
      const initialGraceDeadline = scheduledStart + TOURNAMENT_INITIAL_GRACE_MS;
      if (now < initialGraceDeadline) return;
      finalGraceStartedAt = initialGraceDeadline;
      finalDeleteAt = finalGraceStartedAt + TOURNAMENT_FINAL_GRACE_MS;
    }

    if (!finalDeleteAt) {
      finalDeleteAt = finalGraceStartedAt + TOURNAMENT_FINAL_GRACE_MS;
    }

    if (now >= finalDeleteAt) {
      action = "deleted";
      return null;
    }

    // Persist the grace metadata once. This transaction is idempotent across
    // overlapping/retried scheduler invocations.
    if (Number(current.finalGraceStartedAt) === finalGraceStartedAt &&
        Number(current.finalDeleteAt) === finalDeleteAt &&
        current.graceUsed === true) {
      return;
    }

    current.graceUsed = true;
    current.graceAppliedAt = finalGraceStartedAt;
    current.finalGraceStartedAt = finalGraceStartedAt;
    current.finalDeleteAt = finalDeleteAt;
    current.updatedAt = now;
    action = "grace_started";
    return current;
  }, undefined, false);

  if (!transaction.committed || !action || !prior) return action;

  if (action === "grace_started") {
    await notifyTournamentPlayers(
      tournamentId,
      prior,
      now,
      'Your tournament "' + (prior.name || "Tournament") +
        '" did not start within one hour of its scheduled time. It has one final 24-hour grace period, ending ' +
        new Date(Number(transaction.snapshot.val().finalDeleteAt)).toLocaleString("en-NG", { timeZone: "Africa/Lagos" }) + "."
    );
    logger.info("Unstarted tournament received its final 24-hour grace period", {
      tournamentId,
      finalDeleteAt: transaction.snapshot.val().finalDeleteAt
    });
  } else if (action === "deleted") {
    await notifyTournamentPlayers(
      tournamentId,
      prior,
      now,
      'Your tournament "' + (prior.name || "Tournament") +
        '" was automatically deleted because it still had not started after its final 24-hour grace period.'
    );
    logger.info("Unstarted tournament deleted after its final grace deadline", { tournamentId });
  }

  return action;
}

exports.cleanupInactiveRooms = onSchedule(
  {
    schedule: "every 1 minutes",
    timeZone: "Africa/Lagos",
    region: "us-central1",
    maxInstances: 1,
    timeoutSeconds: 540,
    memory: "256MiB"
  },
  async () => {
    const snapshot = await db.ref("mp_rooms").get();
    const rooms = snapshot.val() || {};
    const now = Date.now();
    let deleted = 0;

    for (const [roomId, room] of Object.entries(rooms)) {
      if (!isOrdinaryRoom(room)) continue;
      const lastActivity = roomLastActivity(room, roomId);
      if (lastActivity && now - lastActivity < INACTIVE_LIMIT_MS) continue;

      try {
        if (await expireRoomIfStillInactive(roomId, now)) deleted++;
      } catch (error) {
        logger.error("Scheduled inactive-room cleanup failed for a room", {
          roomId,
          error: String(error)
        });
      }
    }

    // Ordinary room expiry deliberately excludes tournament rooms. Unstarted
    // tournament registration has its own schedule/grace lifecycle below.
    let tournamentGraceStarted = 0;
    let tournamentDeleted = 0;
    let tournamentCount = 0;
    try {
      const tournamentSnapshot = await db.ref("mp_tournaments").get();
      const tournaments = tournamentSnapshot.val() || {};
      tournamentCount = Object.keys(tournaments).length;

      for (const [tournamentId, tournament] of Object.entries(tournaments)) {
        if (!tournament || tournament.status !== "registration") continue;
        try {
          const action = await expireUnstartedTournamentIfNeeded(tournamentId, now);
          if (action === "grace_started") tournamentGraceStarted++;
          if (action === "deleted") tournamentDeleted++;
        } catch (error) {
          logger.error("Scheduled unstarted-tournament cleanup failed", {
            tournamentId,
            error: String(error)
          });
        }
      }
    } catch (error) {
      logger.error("Could not scan scheduled tournament lifecycle", {
        error: String(error)
      });
    }

    logger.info("Inactive-room and unstarted-tournament cleanup finished", {
      scannedRooms: Object.keys(rooms).length,
      deletedRooms: deleted,
      scannedTournaments: tournamentCount,
      tournamentsGrantedFinalGrace: tournamentGraceStarted,
      tournamentsDeleted: tournamentDeleted,
      unstartedTournamentsDeletedAfterFinalGrace: tournamentDeleted,
      activeTournamentMatchesPreserved: true
    });
  }
);


// ---------------------------------------------------------------------------
// ESI official Gmail delivery.
// Gmail OAuth credentials are Firebase Functions secrets; never put them in
// browser code. Authorise elitescholarinstitute@gmail.com once, then all
// approved ESI email jobs can be sent automatically by this backend.
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { getAuth } = require("firebase-admin/auth");

const notificationAuthApp = initializeApp({ projectId: "elite-notification" }, "esi-notification-auth");
const notificationAuth = getAuth(notificationAuthApp);

const GMAIL_CLIENT_ID = defineSecret("GMAIL_CLIENT_ID");
const GMAIL_CLIENT_SECRET = defineSecret("GMAIL_CLIENT_SECRET");
const GMAIL_REFRESH_TOKEN = defineSecret("GMAIL_REFRESH_TOKEN");
const ESI_ADMIN_EMAIL = "admin@elitescholarinstitute.app";
const ESI_SENDER_EMAIL = "elitescholarinstitute@gmail.com";
const ESI_SENDER_NAME = "Elite Scholar Institute";
const ESI_PUBLIC_ORIGIN = "https://elitescholarinstitute.pages.dev";
const ESI_ALLOWED_ORIGINS = [
  ESI_PUBLIC_ORIGIN,
  "https://appassets.androidplatform.net"
];
const MAX_EMAIL_ATTACHMENT_BYTES = 12 * 1024 * 1024;

function escapeEmailHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>\"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function safeHeader(value) {
  return String(value == null ? "" : value).replace(/[\r\n]+/g, " ").trim();
}

function base64Url(value) {
  return Buffer.from(value).toString("base64")
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function getGmailAccessToken() {
  const params = new URLSearchParams({
    client_id: GMAIL_CLIENT_ID.value(),
    client_secret: GMAIL_CLIENT_SECRET.value(),
    refresh_token: GMAIL_REFRESH_TOKEN.value(),
    grant_type: "refresh_token"
  });
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params,
    signal: AbortSignal.timeout(20000)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.access_token) {
    logger.error("Gmail OAuth token refresh failed", { status: response.status, error: result.error });
    throw new Error("Gmail authorisation is incomplete or expired. Reconnect the official ESI Gmail account.");
  }
  return result.access_token;
}

async function assertOfficialGmailAccount(accessToken) {
  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", {
    headers: { Authorization: "Bearer " + accessToken },
    signal: AbortSignal.timeout(15000)
  });
  const profile = await response.json().catch(() => ({}));
  if (!response.ok || String(profile.emailAddress || "").toLowerCase() !== ESI_SENDER_EMAIL) {
    throw new Error("Please authorise the exact Gmail account " + ESI_SENDER_EMAIL + " before sending ESI emails.");
  }
  return profile;
}

function renderEsiEmail(data, user) {
  const displayName = String(user.displayName || user.email || "ESI Scholar").trim();
  const title = escapeEmailHtml(data.title);
  const message = escapeEmailHtml(data.message).replace(/\r?\n/g, "<br>");
  const safeImageUrl = data.imageUrl ? escapeEmailHtml(data.imageUrl) : "";
  const image = safeImageUrl
    ? '<div style="margin:20px auto;text-align:center"><a href="' + safeImageUrl + '" target="_blank" rel="noopener" style="display:block;text-decoration:none"><img src="' + safeImageUrl + '" alt="Image shared by Elite Scholar Institute. Open the image if it is not displayed automatically." style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:12px;margin:0 auto"></a><p style="margin:10px 0 0;font-size:13px"><a href="' + safeImageUrl + '" target="_blank" rel="noopener" style="color:#174ea6;text-decoration:underline;font-weight:bold">View or download the original image</a></p><p style="margin:5px 0 0;font-size:11px;color:#64748b">Image hosted securely by ESI storage or the supplied HTTPS image source.</p></div>'
    : "";
  const mediaLinks = Array.isArray(data.mediaFiles) ? data.mediaFiles.filter(file=>file && /^https:\/\//i.test(file.url||'')).map(file=>{
    const video=String(file.mimeType||'').startsWith('video/');
    return '<div style="margin:10px 0;padding:12px;background:#f1f5f9;border-radius:8px"><a href="'+escapeEmailHtml(file.url)+'" target="_blank" rel="noopener" style="color:#174ea6;font-weight:bold;text-decoration:underline">'+(video?'▶ Watch or download video: ':'📄 Download PDF: ')+escapeEmailHtml(file.filename||'ESI attachment')+'</a>'+(file.caption?'<p style="margin:7px 0 0;color:#475569;font-size:13px;line-height:1.5">'+escapeEmailHtml(String(file.caption).slice(0,1200))+'</p>':'')+'</div>';
  }).join('') : "";
  return '<!doctype html><html><body style="margin:0;padding:24px;background:#f3f5f9;font-family:Arial,sans-serif;color:#14213d">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#fff;border-radius:18px;overflow:hidden">' +
    '<tr><td style="background:#04142f;padding:24px;text-align:center;color:#fff"><div style="font-size:12px;letter-spacing:2px;color:#d4af37;font-weight:bold">ELITE SCHOLAR INSTITUTE</div><div style="font-size:22px;font-weight:bold;margin-top:8px">Official ESI Update</div></td></tr>' +
    '<tr><td style="padding:28px 26px"><p style="font-size:14px">Hello ' + escapeEmailHtml(displayName) + ',</p>' +
    '<h1 style="font-size:22px;line-height:1.35;color:#04142f">' + title + '</h1>' +
    '<p style="font-size:15px;line-height:1.75;color:#334155">' + message + '</p>' + image + mediaLinks +
    '<p style="text-align:center;margin:28px 0"><a href="' + escapeEmailHtml(data.link) + '" style="display:inline-block;background:#d4af37;color:#04142f;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:10px">OPEN IN ESI</a></p>' +
    '<p style="font-size:12px;color:#64748b">This official message was sent to ' + escapeEmailHtml(user.email) + ' because this address is registered with ESI.</p></td></tr>' +
    '<tr><td style="background:#f8fafc;padding:16px;text-align:center;font-size:11px;color:#64748b">Elite Scholar Institute · Learn. Compete. Excel.</td></tr>' +
    '</table></td></tr></table></body></html>';
}

function buildRawEmail({ to, subject, html, attachments = [] }) {
  const boundary = "esi_" + require("crypto").randomBytes(18).toString("hex");
  const headers = [
    "From: " + ESI_SENDER_NAME + " <" + ESI_SENDER_EMAIL + ">",
    "To: " + safeHeader(to),
    "Subject: =?UTF-8?B?" + Buffer.from(safeHeader(subject)).toString("base64") + "?=",
    "MIME-Version: 1.0"
  ];
  if (!attachments.length) {
    headers.push('Content-Type: text/html; charset="UTF-8"', "Content-Transfer-Encoding: base64", "", Buffer.from(html, "utf8").toString("base64"));
    return base64Url(headers.join("\r\n"));
  }
  headers.push('Content-Type: multipart/mixed; boundary="' + boundary + '"', "");
  let body = "--" + boundary + '\r\nContent-Type: text/html; charset="UTF-8"\r\nContent-Transfer-Encoding: base64\r\n\r\n' +
    Buffer.from(html, "utf8").toString("base64") + "\r\n";
  for (const file of attachments) {
    const name = safeHeader(file.filename || "ESI-attachment");
    const mime = /^[\w.+-]+\/[\w.+-]+$/.test(file.mimeType || "") ? file.mimeType : "application/octet-stream";
    body += "--" + boundary + '\r\nContent-Type: ' + mime + '; name="' + name.replace(/["\\]/g, "_") + '"\r\n' +
      'Content-Disposition: attachment; filename="' + name.replace(/["\\]/g, "_") + '"\r\n' +
      "Content-Transfer-Encoding: base64\r\n\r\n" + file.contentBase64.replace(/\s/g, "") + "\r\n";
  }
  body += "--" + boundary + "--";
  return base64Url(headers.join("\r\n") + "\r\n" + body);
}

async function sendGmailMessage(accessToken, user, subject, html, attachments = []) {
  const raw = buildRawEmail({ to: user.email, subject, html, attachments });
  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: "Bearer " + accessToken, "Content-Type": "application/json" },
    body: JSON.stringify({ raw }),
    signal: AbortSignal.timeout(25000)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error("Gmail rejected message (" + response.status + "): " +
      String(result.error && result.error.message || "delivery failed").slice(0, 220));
  }
  return result.id || null;
}

function validateEmailAttachments(value) {
  if(value==null)return [];
  if(!Array.isArray(value)||value.length>2)throw new Error("Attach at most one PDF and one video.");
  let pdfCount=0,videoCount=0;
  return value.map(file=>{
    const filename=safeHeader(file&&file.filename),mimeType=String(file&&file.mimeType||"application/octet-stream"),contentBase64=String(file&&file.contentBase64||"");
    if(!filename||filename.length>120||!/^[\w.+-]+\/[\w.+-]+$/.test(mimeType)||!/^[A-Za-z0-9+/]*={0,2}$/.test(contentBase64)||contentBase64.length%4!==0)throw new Error("One of the attachments is invalid.");
    const bytes=Buffer.from(contentBase64,"base64");
    if(!bytes.length||bytes.length>2*1024*1024)throw new Error("Each PDF or video must be no larger than 2 MB.");
    if(mimeType==="application/pdf")pdfCount++;
    else if(/^video\/(mp4|webm|quicktime|3gpp|ogg)$/i.test(mimeType))videoCount++;
    else throw new Error("Only PDF and supported video files are accepted.");
    if(pdfCount>1||videoCount>1)throw new Error("Attach at most one PDF and one video.");
    return {filename,mimeType,contentBase64};
  });
}

async function verifyEsiAdmin(request, response) {
  const authorization = String(request.get("authorization") || "");
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    response.status(401).json({ error: "Sign in as the ESI administrator first." });
    return false;
  }
  let caller;
  try {
    caller = await notificationAuth.verifyIdToken(match[1], true);
  } catch (_) {
    response.status(401).json({ error: "Your admin session is invalid or expired. Sign in again." });
    return false;
  }
  if (String(caller.email || "").toLowerCase() !== ESI_ADMIN_EMAIL) {
    response.status(403).json({ error: "Only the verified ESI administrator can send announcements." });
    return false;
  }
  return true;
}

// Admin broadcast: attempt one individually addressed Gmail message for every
// enabled ESI account with an email address. Gmail provider quotas remain authoritative.
exports.sendEsiAnnouncement = onRequest(
  {
    region: "us-central1",
    timeoutSeconds: 540,
    memory: "512MiB",
    maxInstances: 1,
    secrets: [GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN],
    cors: ESI_ALLOWED_ORIGINS
  },
  async (request, response) => {
    if (request.method !== "POST") {
      response.set("Allow", "POST");
      response.status(405).json({ error: "Method not allowed." });
      return;
    }
    try {
      if (!await verifyEsiAdmin(request, response)) return;
      const data = request.body || {};
      const title = String(data.title || "").trim();
      const message = String(data.message || "").trim();
      const imageUrl = String(data.imageUrl || "").trim();
      const rawLink = String(data.link || "/notification.html").trim();
      if (!title || !message) {
        response.status(400).json({ error: "A title and message are required." });
        return;
      }
      if (title.length > 140 || message.length > 10000) {
        response.status(400).json({ error: "The announcement is too long." });
        return;
      }
      if (imageUrl && !/^https:\/\//i.test(imageUrl)) {
        response.status(400).json({ error: "The image must use a public HTTPS URL." });
        return;
      }
      const link = rawLink.startsWith("/") && !rawLink.startsWith("//")
        ? ESI_PUBLIC_ORIGIN + rawLink : rawLink;
      if (!/^https:\/\/elitescholarinstitute\.pages\.dev(?:\/|$)/i.test(link)) {
        response.status(400).json({ error: "The announcement link must point to the official ESI website." });
        return;
      }
      const broadcastId = String(data.broadcastId || "").trim();
      if (!/^[A-Za-z0-9_-]{8,128}$/.test(broadcastId)) {
        response.status(400).json({ error: "A valid announcement ID is required for safe, duplicate-resistant delivery." });
        return;
      }
      const attachments = validateEmailAttachments(data.attachments);
      const mediaFiles = Array.isArray(data.mediaFiles) ? data.mediaFiles : [];
      if(mediaFiles.length>2 || mediaFiles.some(file=>!file || !/^https:\/\//i.test(String(file.url||'')) || !(Number(file.size)>0 && Number(file.size)<=2*1024*1024) || String(file.caption||'').length>1200 || !/^(application\/pdf|video\/(mp4|webm|quicktime|3gpp|ogg))$/i.test(String(file.mimeType||''))) ||
         mediaFiles.filter(file=>file.mimeType==='application/pdf').length>1 || mediaFiles.filter(file=>String(file.mimeType||'').startsWith('video/')).length>1){
        response.status(400).json({error:"Attach at most one PDF and one supported video, using secure HTTPS links."});return;
      }
      const accessToken = await getGmailAccessToken();
      await assertOfficialGmailAccount(accessToken);
      let pageToken;
      let scanned = 0;
      let sent = 0;
      let skipped = 0;
      let alreadySent = 0;
      let inProgress = 0;
      let failedCount = 0;
      const failures = [];
      let providerLimited = false;
      const deliveryRoot = db.ref("esi_announcement_email_delivery/" + broadcastId);
      do {
        const page = await getAuth().listUsers(1000, pageToken);
        scanned += page.users.length;
        const recipients = page.users.filter(user => user.email && user.disabled !== true);
        skipped += page.users.length - recipients.length;
        for (const user of recipients) {
          const recipientRef = deliveryRoot.child(user.uid);
          const now = Date.now();
          const claim = await recipientRef.transaction(current => {
            if (current && current.status === "sent") return;
            if (current && current.status === "sending" &&
                now - Number(current.startedAt || now) < 10 * 60 * 1000) return;
            return {
              status: "sending",
              startedAt: now,
              email: user.email,
              broadcastId
            };
          });
          if (!claim.committed) {
            const state = claim.snapshot.val();
            if (state && state.status === "sent") alreadySent++;
            else inProgress++;
            continue;
          }
          try {
            await sendGmailMessage(accessToken, user, title, renderEsiEmail({
              title, message, imageUrl, link, mediaFiles
            }, user), attachments);
            await recipientRef.update({
              status: "sent",
              sentAt: Date.now(),
              email: user.email,
              broadcastId
            });
            sent++;
          } catch (error) {
            failedCount++;
            await recipientRef.update({
              status: "failed",
              failedAt: Date.now(),
              email: user.email,
              error: String(error && error.message || error).slice(0, 260),
              broadcastId
            }).catch(writeError => logger.error("Could not save ESI email failure state", writeError));
            if (failures.length < 50) failures.push({
              email: user.email,
              error: String(error && error.message || error).slice(0, 260)
            });
            // Stop only when Gmail itself reports a quota/rate limit. Other
            // recipient failures are recorded and the remaining accounts continue.
            if (/429|quota|rate.?limit|daily limit|user.?rate.?limit/i.test(String(error && error.message || error))) {
              providerLimited = true;
              break;
            }
          }
        }
        if (providerLimited) break;
        pageToken = page.pageToken;
      } while (pageToken);
      const complete = !providerLimited && failedCount === 0 && inProgress === 0;
      const responseBody = {
        ok: complete,
        sender: ESI_SENDER_EMAIL,
        broadcastId,
        scanned, sent, skipped, alreadySent, inProgress,
        failed: failedCount,
        failureSamples: failures,
        providerLimited,
        complete
      };
      logger.info("ESI Gmail broadcast completed", responseBody);
      response.status(200).json(responseBody);
    } catch (error) {
      logger.error("ESI Gmail announcement failed", error);
      response.status(503).json({
        error: String(error && error.message || "Gmail delivery is not configured.").slice(0, 300)
      });
    }
  }
);

// Authenticated health check used during the one-time Gmail setup.
exports.checkEsiGmailConnection = onRequest(
  {
    region: "us-central1",
    timeoutSeconds: 60,
    memory: "256MiB",
    maxInstances: 1,
    secrets: [GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN],
    cors: ESI_ALLOWED_ORIGINS
  },
  async (request, response) => {
    if (request.method !== "GET") {
      response.set("Allow", "GET");
      response.status(405).json({ error: "Method not allowed." });
      return;
    }
    try {
      if (!await verifyEsiAdmin(request, response)) return;
      const accessToken = await getGmailAccessToken();
      const profile = await assertOfficialGmailAccount(accessToken);
      response.status(200).json({ ok: true, sender: profile.emailAddress, provider: "Gmail API" });
    } catch (error) {
      logger.error("ESI Gmail connection check failed", error);
      response.status(503).json({ ok: false, error: String(error && error.message || error).slice(0, 250) });
    }
  }
);


// Automatic transactional emails. ESI's multiplayer/friend/challenge/tournament
// code already writes these events to mp_notifications/{uid}; this server trigger
// turns each new in-app event into an individual Gmail message without requiring
// the student or an administrator to press Send.
exports.emailNewEsiActivity = onValueCreated(
  {
    ref: "/mp_notifications/{uid}/{notificationId}",
    region: "us-central1",
    retry: true,
    maxInstances: 5,
    secrets: [GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN]
  },
  async event => {
    const uid = String(event.params.uid || "");
    const notificationId = String(event.params.notificationId || "");
    const item = event.data.val() || {};
    if (!uid || !notificationId || item.emailDelivery === false) return;

    const preference = await db.ref("esi_email_preferences/" + uid + "/transactional").get();
    if (preference.exists() && preference.val() === false) return;

    const deliveryRef = db.ref("esi_email_delivery/" + uid + "/" + notificationId);
    const now = Date.now();
    let claimed = false;
    const claim = await deliveryRef.transaction(current => {
      if (current && current.status === "sent") return;
      if (current && current.status === "sending" && now - Number(current.startedAt || now) < 10 * 60 * 1000) return;
      claimed = true;
      return {
        status: "sending",
        startedAt: now,
        type: String(item.type || "activity").slice(0, 80)
      };
    }, undefined, false);
    if (!claim.committed || !claimed) return;

    try {
      const user = await getAuth().getUser(uid);
      if (!user.email || user.disabled) {
        await deliveryRef.update({ status: "skipped", reason: "No active email address", finishedAt: Date.now() });
        return;
      }
      const accessToken = await getGmailAccessToken();
      const profile = await assertOfficialGmailAccount(accessToken);
      const title = String(item.title || item.fromName || "ESI Account Activity").slice(0, 140);
      const message = String(item.text || item.message || "There is a new update in your ESI account.").slice(0, 5000);
      const rawLink = String(item.link || "").trim();
      const link = /^https:\/\/elitescholarinstitute\.pages\.dev(?:\/|$)/i.test(rawLink)
        ? rawLink : ESI_PUBLIC_ORIGIN + "/quiz.html";
      const imageUrl = String(item.imageUrl || item.mediaUrl || "").trim();
      const html = renderEsiEmail({ title, message, link, imageUrl: /^https:\/\//i.test(imageUrl) ? imageUrl : "" }, user);
      const gmailMessageId = await sendGmailMessage(accessToken, user, "ESI: " + title, html);
      await deliveryRef.update({
        status: "sent",
        sender: profile.emailAddress,
        gmailMessageId: gmailMessageId || null,
        finishedAt: Date.now()
      });
      logger.info("Automatic ESI activity email sent", { uid, notificationId, type: item.type || "activity" });
    } catch (error) {
      await deliveryRef.update({
        status: "failed",
        error: String(error && error.message || error).slice(0, 300),
        finishedAt: Date.now()
      }).catch(() => {});
      logger.error("Automatic ESI activity email failed", {
        uid, notificationId, error: String(error && error.message || error).slice(0, 300)
      });
      throw error;
    }
  }
);


// Secure bridge between the verified central ESI account and the legacy
// Single Player Firebase project. Existing secondary UIDs and leaderboard rows
// are retained; only a verified central email can obtain a custom token for
// the secondary account with that same email.
const soloLeaderboardAdminApp = initializeApp(
  { projectId: "leadersboard-7dacc", databaseURL: "https://leadersboard-7dacc-default-rtdb.firebaseio.com" },
  "esi-solo-leaderboard-admin"
);
const soloLeaderboardAdminAuth = getAuth(soloLeaderboardAdminApp);
const soloLeaderboardAdminDb = getDatabase(soloLeaderboardAdminApp);

exports.linkSoloLeaderboardIdentity = onRequest(
  {
    region: "us-central1",
    timeoutSeconds: 30,
    memory: "256MiB",
    maxInstances: 20,
    cors: ESI_ALLOWED_ORIGINS
  },
  async (request, response) => {
    if (request.method !== "POST") {
      response.set("Allow", "POST");
      response.status(405).json({ error: "Method not allowed." });
      return;
    }

    const authorization = String(request.get("authorization") || "");
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (!match) {
      response.status(401).json({ error: "Sign in to your ESI account first." });
      return;
    }

    try {
      // Verify issuer, audience, signature, expiry, revocation and verified email
      // against the central ESI project before touching the secondary project.
      const caller = await getAuth().verifyIdToken(match[1], true);
      if (caller.aud !== "project-76067" ||
          caller.iss !== "https://securetoken.google.com/project-76067" ||
          caller.email_verified !== true ||
          typeof caller.email !== "string" ||
          !caller.email.trim()) {
        response.status(403).json({ error: "A verified permanent ESI account is required." });
        return;
      }

      const email = caller.email.trim().toLowerCase();
      let soloUser;
      try {
        soloUser = await soloLeaderboardAdminAuth.getUserByEmail(email);
      } catch (lookupError) {
        if (!lookupError || lookupError.code !== "auth/user-not-found") throw lookupError;
        try {
          // A verified ESI email may provision its matching secondary identity
          // when no legacy Single Player account exists.
          soloUser = await soloLeaderboardAdminAuth.createUser({
            email,
            emailVerified: true,
            displayName: String(caller.name || "").slice(0, 100) || undefined
          });
        } catch (createError) {
          // Handle simultaneous first sign-ins without creating duplicate users.
          if (!createError || createError.code !== "auth/email-already-exists") throw createError;
          soloUser = await soloLeaderboardAdminAuth.getUserByEmail(email);
        }
      }

      if (!soloUser || soloUser.disabled) {
        response.status(403).json({ error: "The linked Single Player account is disabled or unavailable." });
        return;
      }
      if (!soloUser.emailVerified) {
        soloUser = await soloLeaderboardAdminAuth.updateUser(soloUser.uid, { emailVerified: true });
      }

      const customToken = await soloLeaderboardAdminAuth.createCustomToken(soloUser.uid, {
        esiCentralUid: caller.uid,
        esiVerifiedLink: true
      });
      response.status(200).json({ customToken });
    } catch (error) {
      logger.error("Secure Single Player identity bridge failed", {
        code: error && error.code || "unknown",
        message: String(error && error.message || error).slice(0, 220)
      });
      response.status(503).json({
        error: "The secure Single Player identity bridge is not fully configured. Please try again later."
      });
    }
  }
);

// Trusted score endpoint: only a verified central ESI account can submit.
// Existing Single Player monthly rows and legacy UIDs remain the write target.
exports.submitSinglePlayerScore = onRequest(
  { region: "us-central1", timeoutSeconds: 30, memory: "256MiB", maxInstances: 30, cors: ESI_ALLOWED_ORIGINS },
  async (request, response) => {
    if (request.method !== "POST") {
      response.set("Allow", "POST");
      response.status(405).json({ error: "Method not allowed." });
      return;
    }
    const authorization = String(request.get("authorization") || "");
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (!match) {
      response.status(401).json({ error: "Sign in to your ESI account first." });
      return;
    }
    try {
      const caller = await getAuth().verifyIdToken(match[1], true);
      if (caller.aud !== "project-76067" ||
          caller.iss !== "https://securetoken.google.com/project-76067" ||
          caller.email_verified !== true ||
          typeof caller.email !== "string" || !caller.email.trim() ||
          (caller.firebase && caller.firebase.sign_in_provider === "anonymous")) {
        response.status(403).json({ error: "A verified permanent ESI account is required." });
        return;
      }

      const data = request.body || {};
      const attemptId = String(data.attemptId || "");
      const score = Number(data.score);
      const avgSpeedPerQ = Number(data.avgSpeedPerQ);
      const totalOps = Number(data.totalOps);
      if (!/^[A-Za-z0-9_-]{8,128}$/.test(attemptId) ||
          !Number.isFinite(score) || score < 0 || score > 100 ||
          !Number.isFinite(avgSpeedPerQ) || avgSpeedPerQ < 1 || avgSpeedPerQ > 3600 ||
          !Number.isInteger(totalOps) || totalOps < 1 || totalOps > 1000) {
        response.status(400).json({ error: "The completed quiz result is invalid." });
        return;
      }

      const centralUid = caller.uid;
      const profileSnap = await db.ref("mp_users/" + centralUid).get();
      const profile = profileSnap.val() || {};
      const name = String(profile.username || "").trim();
      if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) {
        response.status(409).json({ error: "Set your permanent username in Multiplayer before your Single Player score can be ranked." });
        return;
      }
      const nameOwner = (await db.ref("mp_usernames/" + name.toLowerCase()).get()).val();
      if (nameOwner !== centralUid) {
        response.status(409).json({ error: "Your Multiplayer username reservation could not be verified." });
        return;
      }

      const email = caller.email.trim().toLowerCase();
      let soloUser;
      try {
        soloUser = await soloLeaderboardAdminAuth.getUserByEmail(email);
      } catch (lookupError) {
        if (!lookupError || lookupError.code !== "auth/user-not-found") throw lookupError;
        soloUser = await soloLeaderboardAdminAuth.createUser({
          email, emailVerified: true, displayName: String(caller.name || name).slice(0, 100)
        });
      }
      if (!soloUser || soloUser.disabled) {
        response.status(403).json({ error: "The Single Player account is unavailable." });
        return;
      }

      const soloUid = soloUser.uid;
      const nameRef = soloLeaderboardAdminDb.ref("leaderboard_names/" + name.toLowerCase());
      const nameClaim = await nameRef.transaction(current => {
        const owner = current && typeof current === "object" ? current.uid : current;
        if (owner && owner !== soloUid) return;
        return { uid: soloUid, name };
      }, undefined, false);
      if (!nameClaim.committed) {
        response.status(409).json({ error: "That username is already reserved by another Single Player account." });
        return;
      }

      const month = new Date().toISOString().slice(0, 7);
      const rowRef = soloLeaderboardAdminDb.ref("leaderboard/" + month + "/" + soloUid);
      let alreadyRecorded = false;
      const result = await rowRef.transaction(current => {
        const row = current && typeof current === "object" ? current : {};
        alreadyRecorded = false;
        const processed = row.processedAttempts && typeof row.processedAttempts === "object" ? row.processedAttempts : {};
        if (processed[attemptId]) {
          alreadyRecorded = true;
          return;
        }
        const quizCount = Math.max(0, Number(row.quizCount) || 0) + 1;
        const totalScore = Math.max(0, Number(row.totalScore) || 0) + score;
        const totalSpeed = Math.max(0, Number(row.totalSpeed) || 0) + avgSpeedPerQ;
        const nextTotalOps = Math.max(0, Number(row.totalOps) || 0) + totalOps;
        processed[attemptId] = true;
        return {
          ...row, uid: soloUid, name, quizCount, totalScore, totalSpeed, totalOps: nextTotalOps,
          avgScore: +(totalScore / quizCount).toFixed(1),
          avgSpeed: +(totalSpeed / quizCount).toFixed(1),
          lastSeen: Date.now(), processedAttempts: processed
        };
      }, undefined, false);
      if (!result.committed && !alreadyRecorded) {
        const latest = result.snapshot && result.snapshot.val();
        alreadyRecorded = !!(latest && latest.processedAttempts && latest.processedAttempts[attemptId]);
      }
      if (!result.committed && !alreadyRecorded) throw new Error("The leaderboard transaction was not committed.");
      response.status(200).json({ ok: true, alreadyRecorded, uid: soloUid, name, month });
    } catch (error) {
      logger.error("Trusted Single Player score submission failed", {
        code: error && error.code || "unknown",
        message: String(error && error.message || error).slice(0, 220)
      });
      response.status(503).json({ error: String(error && error.message || "The Single Player score could not be recorded.").slice(0, 220) });
    }
  }
);

