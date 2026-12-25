# Secure Single Player identity bridge deployment

The Home page authenticates the permanent ESI account in Firebase project
`project-76067`. The Single Player leaderboard retains its own Firebase project,
`leadersboard-7dacc`, and its existing UID-keyed score rows. This bridge lets the
central verified account authenticate the matching existing Single Player UID
without asking the student for a second password or changing leaderboard rows.

## Required cross-project IAM

The Cloud Functions runtime service account for `project-76067` must be allowed
to administer Authentication in `leadersboard-7dacc` and sign custom tokens for
that project.

1. In Google Cloud Console, open project `leadersboard-7dacc` → IAM.
2. Grant the runtime service account used by the second-generation
   `linkSoloLeaderboardIdentity` function the **Firebase Authentication Admin**
   role (`roles/firebaseauth.admin`).
3. In project `project-76067`, open IAM & Admin → Service Accounts. On the same
   runtime service account, grant that service account the
   **Service Account Token Creator** role (`roles/iam.serviceAccountTokenCreator`)
   on itself. This permits the Admin SDK to sign a custom token for
   `leadersboard-7dacc` using IAM Credentials; do not download or commit a key.
4. In the Single Player Realtime Database rules, allow the server-issued
   `auth.token.esiVerifiedLink === true` claim anywhere a verified-account
   provider allowlist currently accepts only `google.com` or `password`.
   In particular, update the `leaderboard_names/$name` write condition in
   `FIREBASE_ACCOUNT_DATA_RULES.md` as shown there. Keep the existing UID-owner
   checks and email-verified check intact.
5. Ensure the Identity Toolkit API is enabled for `leadersboard-7dacc`.
6. Deploy only the bridge function from the repository root:

   `firebase deploy --only functions:linkSoloLeaderboardIdentity --project project-76067`

The runtime service account shown in the deployed function details is authoritative;
do not assume it is the App Engine or Compute default if the function was configured
with a custom service account.

## Security and data preservation

- The endpoint accepts only a valid, non-revoked ID token issued for
  `project-76067` with `email_verified=true`.
- It looks up the existing secondary user by the exact verified email. If found,
  its existing UID is retained, preserving its existing leaderboard rows and
  username reservation. It provisions a secondary user only when none exists.
- It never accepts a UID, email, password, or custom token from the browser as
  an authority. The browser receives a short-lived custom token only after the
  server verifies the central account.
- Anonymous users cannot call the bridge successfully and are not linked.
- The Single Player database and leaderboard paths remain separate from
  Multiplayer data.

Until the IAM grants and function deployment are complete, the bridge returns a
configuration error and the Single Player permanent leaderboard must remain
unavailable rather than pretending authentication succeeded.
