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

    logger.info("Inactive-room cleanup finished", {
      scanned: Object.keys(rooms).length,
      deleted,
      tournamentRoomsPreserved: true
    });
  }
);
