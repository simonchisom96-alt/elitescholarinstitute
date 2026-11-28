# Deploy the automatic room and tournament cleanup

The scheduled cleanup lives in the Firebase project **project-76067**. It runs every minute from the server and does not depend on any player opening the app.

## Ordinary Multiplayer rooms

Every ordinary room is eligible: public/private, duel/team, custom, challenge, and quick-match rooms. If its `lastActivityAt` (or its creation timestamp when no activity timestamp exists) is at least 60 minutes old, the scheduled function deletes it, even if one or more participants are still online.

The cleanup also removes the room's private-code reservation (only if it still points to that room), stale `mp_users/{uid}/activeRooms/{roomId}` references, matching `activeRoomId` values, and `mp_room_predictions/{roomId}`. It uses a Realtime Database transaction so a concurrent activity timestamp update wins over a stale cleanup read.

Tournament match rooms are excluded from ordinary one-hour room cleanup.

## Unstarted tournaments

For a tournament whose status remains `registration`:

1. Its scheduled start time passes.
2. It gets one initial **60-minute** start window.
3. If it is still unstarted after that hour, the server records a final grace deadline exactly **24 hours later** (25 hours after the original scheduled start).
4. If the tournament is still in `registration` at that final deadline, the server deletes the tournament record automatically, regardless of whether all participants are online.

The deadline is enforced by the server scheduler, not by browser presence or a participant's device. A tournament that changes to `active`, `ended`, or `cancelled` before the final deadline is preserved. The scheduled sweep runs every minute, so deletion occurs on the first sweep at or after the deadline (normally within about one minute). Legacy records with the old grace markers are normalized using their stored original start/grace timestamp; repeated sweeps never extend the final deadline.

## One-time deployment

The source code being pushed to GitHub does **not** itself deploy or activate a Firebase Cloud Function. Deploy this function once to the Firebase project:

1. Open a terminal in the repository root.
2. Ensure the Firebase project has a billing account and is on the Blaze plan. Scheduled Cloud Functions require billing.
3. Install/update Firebase CLI and sign in:
   `npm install -g firebase-tools`
   `firebase login`
4. Deploy only this function:
   `firebase deploy --only functions:cleanupInactiveRooms --project project-76067`
5. In Firebase Console → Functions, confirm `cleanupInactiveRooms` is deployed. In Google Cloud Scheduler, confirm its scheduled job is enabled.

The function uses the project's managed runtime identity and Firebase Admin SDK. Do not add a service-account JSON key to the repository.

The client-side cleanup remains as a convenience while Multiplayer is open, but the scheduled server function is what guarantees cleanup while everyone is offline.

Do not replace the project's existing Realtime Database rules with the account-data fragment in `FIREBASE_ACCOUNT_DATA_RULES.md`. Merge that fragment into the existing rules separately.
