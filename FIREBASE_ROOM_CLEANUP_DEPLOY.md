# Deploy the automatic one-hour room cleanup

The scheduled cleanup is part of the Firebase project **project-76067**. It runs every minute, deletes ordinary Multiplayer rooms after 60 minutes of inactivity, and independently manages unstarted tournament registration deadlines. It preserves active tournament matches and match-history records.

## One-time deployment

1. Open a terminal in the repository root.
2. Make sure the Firebase project has a billing account and is on the Blaze plan. Cloud Functions deployments require Blaze.
3. Install or update the Firebase CLI, then sign in:
   `npm install -g firebase-tools`
   `firebase login`
4. Deploy only this function:
   `firebase deploy --only functions:cleanupInactiveRooms --project project-76067`
5. In Firebase Console → Functions, confirm that `cleanupInactiveRooms` is deployed. In Google Cloud Scheduler, confirm its scheduled job is enabled.

The function uses the project's managed runtime identity and Firebase Admin SDK; do not add a service-account JSON key to the repository. The same scheduled function also grants one final 24-hour grace period to an unstarted tournament if fewer than two players are registered or no registered player is online at its scheduled start. If it is still unstarted when that grace period expires, the registration record is deleted and registered players receive an in-app notification. Active, ended, and cancelled tournaments are not deleted.

## What it removes

- The expired `mp_rooms/{roomId}` record
- The room's private-code reservation, only if it still points to that room
- Stale `mp_users/{uid}/activeRooms/{roomId}` references
- `activeRoomId` values only when they still point to that room
- The separate `mp_room_predictions/{roomId}` record

It does not delete `mp_matches` history or active tournament match rooms. Only still-unstarted tournament registrations that miss their final grace deadline are deleted.

## Important

The client-side cleanup still runs when a user signs into Multiplayer. The scheduled function is what makes cleanup independent of someone opening the app. A scheduled sweep can run up to one minute after the 60-minute inactivity threshold.

Do not replace the project's existing Realtime Database rules with the account-data fragment in `FIREBASE_ACCOUNT_DATA_RULES.md`. That fragment must be merged into the existing rules separately.
