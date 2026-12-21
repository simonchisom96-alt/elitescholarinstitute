import { cors, json, preflight, readJson, sendOneSignal, verifyFirebaseUserToken, getConstants } from "../../_lib/onesignal.js";

export async function onRequest({ request, env }) {
  const early = preflight(request);
  if (early) return early;
  const headers = cors(request);
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const user = await verifyFirebaseUserToken(request);
    const body = await readJson(request);
    const title = String(body.title || "").trim();
    const message = String(body.message || "").trim();
    const imageUrl = String(body.imageUrl || "").trim();
    const targetUrl = String(body.url || "/notification.html").trim();
    const subscriptionId = String(body.subscriptionId || "").trim();
    const externalId = String(body.externalId || "").trim();
    const deliveryId = String(body.deliveryId || "").trim();
    const notificationId = String(body.notificationId || "").trim();

    if (!title || !message) return json({ error: "Notification title and message are required" }, 400);
    if (!/^[A-Za-z0-9_-]{8,128}$/.test(notificationId)) return json({ error: "A valid ESI notification ID is required" }, 400);
    if (title.length > 100 || message.length > 4000 || imageUrl.length > 2000 || targetUrl.length > 1000) {
      return json({ error: "Notification payload is too large" }, 400);
    }
    if (imageUrl && !/^https:\/\//i.test(imageUrl)) return json({ error: "Notification image URL must be public HTTPS" }, 400);
    if (!targetUrl.startsWith("/") || targetUrl.startsWith("//")) return json({ error: "Notification URL must be a same-site path" }, 400);
    if (subscriptionId && !/^[0-9a-f-]{16,80}$/i.test(subscriptionId)) {
      return json({ error: "Invalid OneSignal subscription id" }, 400);
    }
    if (deliveryId && (deliveryId.length > 128 || !/^[A-Za-z0-9._:-]+$/.test(deliveryId))) return json({ error: "Invalid notification delivery ID" }, 400);
    if (subscriptionId && externalId) {
      return json({ error: "Choose one device target: subscriptionId or externalId, not both." }, 400);
    }
    if (subscriptionId && user.email !== "admin@elitescholarinstitute.app") {
      return json({ error: "Only the ESI administrator can target an individual subscription." }, 403);
    }
    if (externalId && (externalId.length > 128 || externalId !== String(user.sub))) {
      return json({ error: "External ID must match the signed-in account." }, 403);
    }
    // A member can request a push only for a newly-created canonical post
    // owned by their Firebase UID. The client cannot choose another sender.
    const authorization = request.headers.get("Authorization") || "";
    const tokenMatch = /^Bearer\s+(.+)$/i.exec(authorization);
    if (!tokenMatch) return json({ error: "Missing Firebase authorization" }, 401);
    const recordUrl = "https://elite-notification-default-rtdb.firebaseio.com/notifications/" +
      encodeURIComponent(notificationId) + ".json?auth=" + encodeURIComponent(tokenMatch[1]);
    const recordResponse = await fetch(recordUrl, {
      headers: { "Accept": "application/json" },
      signal: AbortSignal.timeout(10000)
    });
    if (!recordResponse.ok) return json({ error: "Could not verify the ESI post owner." }, 403);
    const record = await recordResponse.json().catch(() => null);
    const allowedTypes = ["message", "image", "poll", "quiz"];
    const postAge = Date.now() - Number(record && record.timestamp || 0);
    if (!record || String(record.uid || "") !== String(user.sub) ||
        !allowedTypes.includes(String(record.type || "")) ||
        !Number.isFinite(postAge) || postAge < -60000 || postAge > 5 * 60 * 1000) {
      return json({ error: "Push is allowed only for a newly created post owned by this account." }, 403);
    }

    const { WEBSITE_ORIGIN } = getConstants();
    const result = await sendOneSignal(env, {
      title, message, imageUrl, url: WEBSITE_ORIGIN + targetUrl, subscriptionId, externalId, deliveryId
    });
    return json({
      ok: true, id: result.id, recipients: result.recipients ?? null,
      targeted: subscriptionId ? "subscription" : externalId ? "external ID" : "Subscribed Users",
      imageAttached: Boolean(imageUrl)
    }, 200);
  } catch (error) {
    console.error("[ESI OneSignal]", error?.message || error);
    const status = error.statusCode && error.statusCode < 500 ? error.statusCode : 502;
    return json({ error: error.message || "Push delivery failed" }, status);
  }
}