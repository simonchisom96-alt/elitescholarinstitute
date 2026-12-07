"use strict";

const { onSchedule } = require("firebase-functions/v2/scheduler");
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
// ESI official email announcements
// Uses Resend from a server-side Firebase Function. Never expose the API key
// to browser code. Configure RESEND_API_KEY and ESI_FROM_EMAIL as Firebase
// Functions secrets before enabling delivery.
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { getAuth } = require("firebase-admin/auth");

// The notification/admin page authenticates against elite-notification, while
// the student accounts live in project-76067. Verify the admin's ID token
// against the notification project, then enumerate recipients in this
// function's project (project-76067).
const notificationAuthApp = initializeApp({ projectId: "elite-notification" }, "esi-notification-auth");
const notificationAuth = getAuth(notificationAuthApp);

const RESEND_API_KEY = defineSecret("RESEND_API_KEY");
const ESI_FROM_EMAIL = defineSecret("ESI_FROM_EMAIL");
const ESI_ADMIN_EMAIL = "admin@elitescholarinstitute.app";
const ESI_PUBLIC_ORIGIN = "https://elitescholarinstitute.pages.dev";
const ESI_ALLOWED_ORIGINS = new Set([
  ESI_PUBLIC_ORIGIN,
  "https://appassets.androidplatform.net"
]);

function escapeEmailHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function renderEsiAnnouncement(data, user) {
  const displayName = String(user.displayName || user.email || "ESI Scholar").trim();
  const title = escapeEmailHtml(data.title);
  const message = escapeEmailHtml(data.message).replace(/\r?\n/g, "<br>");
  const link = data.link;
  const image = data.imageUrl
    ? '<img src="' + escapeEmailHtml(data.imageUrl) + '" alt="ESI announcement image" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:12px;margin:20px auto">'
    : "";
  return '<!doctype html><html><body style="margin:0;padding:24px;background:#f3f5f9;font-family:Arial,sans-serif;color:#14213d">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#fff;border-radius:18px;overflow:hidden">' +
    '<tr><td style="background:#04142f;padding:24px;text-align:center;color:#fff"><div style="font-size:12px;letter-spacing:2px;color:#d4af37;font-weight:bold">ELITE SCHOLAR INSTITUTE</div><div style="font-size:22px;font-weight:bold;margin-top:8px">Official ESI Update</div></td></tr>' +
    '<tr><td style="padding:28px 26px"><p style="font-size:14px">Hello ' + escapeEmailHtml(displayName) + ',</p>' +
    '<h1 style="font-size:22px;line-height:1.35;color:#04142f">' + title + '</h1>' +
    '<p style="font-size:15px;line-height:1.75;color:#334155">' + message + '</p>' + image +
    '<p style="text-align:center;margin:28px 0"><a href="' + escapeEmailHtml(link) + '" style="display:inline-block;background:#d4af37;color:#04142f;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:10px">OPEN IN ESI</a></p>' +
    '<p style="font-size:12px;color:#64748b">This official message was sent to ' + escapeEmailHtml(user.email) + ' because this address is registered with ESI.</p></td></tr>' +
    '<tr><td style="background:#f8fafc;padding:16px;text-align:center;font-size:11px;color:#64748b">Elite Scholar Institute · Learn. Compete. Excel.</td></tr>' +
    '</table></td></tr></table></body></html>';
}

async function sendResendEmail(apiKey, from, user, subject, html) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [user.email], subject, html }),
    signal: AbortSignal.timeout(15000)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error("Resend rejected " + user.email + ": " +
      (result.message || result.error || ("HTTP " + response.status)));
  }
  return result.id || null;
}

// Admin-only broadcast. Each recipient receives an individually addressed
// email (no exposed recipient list), with a personalised greeting and link.
exports.sendEsiAnnouncement = onRequest(
  {
    region: "us-central1",
    timeoutSeconds: 540,
    memory: "512MiB",
    maxInstances: 1,
    secrets: [RESEND_API_KEY, ESI_FROM_EMAIL],
    cors: Array.from(ESI_ALLOWED_ORIGINS)
  },
  async (request, response) => {
    if (request.method !== "POST") {
      response.set("Allow", "POST");
      response.status(405).json({ error: "Method not allowed." });
      return;
    }

    try {
      const authorization = String(request.get("authorization") || "");
      const match = authorization.match(/^Bearer\\s+(.+)$/i);
      if (!match) {
        response.status(401).json({ error: "Sign in as the ESI administrator first." });
        return;
      }

      let caller;
      try {
        caller = await notificationAuth.verifyIdToken(match[1], true);
      } catch (_) {
        response.status(401).json({ error: "Your admin session is invalid or expired. Sign in again." });
        return;
      }

      if (String(caller.email || "").toLowerCase() !== ESI_ADMIN_EMAIL || caller.email_verified !== true) {
        response.status(403).json({ error: "Only the verified ESI administrator can send announcements." });
        return;
      }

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
      if (imageUrl && !/^https:\\/\\//i.test(imageUrl)) {
        response.status(400).json({ error: "The image must use a public HTTPS URL." });
        return;
      }
      const link = rawLink.startsWith("/") && !rawLink.startsWith("//")
        ? ESI_PUBLIC_ORIGIN + rawLink
        : rawLink;
      if (!/^https:\\/\\/elitescholarinstitute\\.pages\\.dev\\//i.test(link)) {
        response.status(400).json({ error: "The announcement link must point to the official ESI website." });
        return;
      }

      const apiKey = RESEND_API_KEY.value();
      const from = ESI_FROM_EMAIL.value();
      if (!apiKey || !from) {
        response.status(503).json({ error: "Email delivery is not configured yet. Firebase secrets and deployment are still required." });
        return;
      }
      if (!/^[^<>]+<[^<>@\\s]+@[^<>]+>$/.test(from)) {
        response.status(503).json({ error: "ESI_FROM_EMAIL must use the verified sender format: Elite Scholar Institute <updates@your-domain.com>." });
        return;
      }

      let pageToken;
      let scanned = 0;
      let sent = 0;
      let skipped = 0;
      const failures = [];
      do {
        const page = await getAuth().listUsers(1000, pageToken);
        scanned += page.users.length;
        const recipients = page.users.filter(user => user.email && user.disabled !== true);
        skipped += page.users.length - recipients.length;

        for (let i = 0; i < recipients.length; i += 5) {
          const group = recipients.slice(i, i + 5);
          const results = await Promise.allSettled(group.map(user =>
            sendResendEmail(apiKey, from, user, title, renderEsiAnnouncement({
              title, message, imageUrl, link
            }, user))
          ));
          results.forEach((result, index) => {
            if (result.status === "fulfilled") sent++;
            else if (failures.length < 25) failures.push({
              email: group[index].email,
              error: String(result.reason && result.reason.message || result.reason).slice(0, 300)
            });
          });
        }
        pageToken = page.pageToken;
      } while (pageToken);

      const failed = scanned - skipped - sent;
      logger.info("ESI admin email announcement completed", { scanned, sent, skipped, failed });
      response.status(200).json({ ok: failed === 0, scanned, sent, skipped, failed, failures });
    } catch (error) {
      logger.error("ESI announcement delivery failed", error);
      response.status(500).json({ error: "Email delivery failed. Check the Firebase function logs." });
    }
  }
);
