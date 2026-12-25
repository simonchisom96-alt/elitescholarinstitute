# ESI Google account data — Realtime Database rules addition

The Google identity and private single-player backup use the `project-76067` Realtime Database.

Merge this child into the existing root `rules` object in Firebase Console → Realtime Database → Rules:

```json
"esi_account_data": {
  "$uid": {
    ".read": "auth != null && auth.uid === $uid",
    ".write": "auth != null && auth.uid === $uid"
  }
}
```

Do **not** replace the existing rules with this fragment. Keep all current multiplayer, leaderboard, tournament, and notification rules intact. Add the fragment as a sibling of those existing root paths, validate the complete JSON, then publish.

This rule allows each signed-in Google account to read/write only its own single-player backup at:

`esi_account_data/{googleAuthUid}/singlePlayer` and `esi_account_data/{googleAuthUid}/singlePlayerFirebase`

The client code deliberately does not fall back to a public path if this rule is missing. The new sync writes the Single Player leaderboard snapshots under `singlePlayerFirebase` and restores missing monthly rows to the same Google UID in `leadersboard-7dacc`. Until the rule is merged and published, Google sign-in can succeed but the single-player cloud backup will report a database-permission warning. Existing local data is not deleted.

## Google provider and authorized domains

Enable the Google provider in Authentication → Sign-in method for **both** `project-76067` and `leadersboard-7dacc`, with a support email selected. Keep `elitescholarinstitute.pages.dev` authorized in both projects. The Android shell starts at `https://appassets.androidplatform.net`. In Firebase Authentication → Settings → Authorized domains, add `appassets.androidplatform.net` to **both** `project-76067` and `leadersboard-7dacc`, in addition to the existing Pages domain. Keep the existing authorized domains; do not remove them.


## Enforce one-owner username reservations for verified ESI accounts

The client now uses Multiplayer Firebase as the permanent username authority and mirrors the same unique name into Single Player Firebase. Both registries use Firebase transactions. The rules below permit verified Google and email/password ESI accounts, prevent another UID from taking a reservation, and allow the current owner to release an old name after a successful rename. Merge these children into the existing root `rules` object in the **correct Firebase project**:

### In `leadersboard-7dacc` (Single Player)

```json
"leaderboard_names": {
  "$name": {
    ".read": "auth != null",
    ".write": "auth != null && (auth.token.firebase.sign_in_provider === 'google.com' || auth.token.firebase.sign_in_provider === 'password' || auth.token.esiVerifiedLink === true) && auth.token.email_verified === true && (!data.exists() || data.child('uid').val() === auth.uid) && (!newData.exists() || newData.child('uid').val() === auth.uid)",
    ".validate": "newData.hasChildren(['uid', 'name'])"
  }
}
```

### In `project-76067` (Multiplayer)

```json
"mp_usernames": {
  "$name": {
    ".read": "auth != null",
    ".write": "auth != null && (auth.token.firebase.sign_in_provider === 'google.com' || auth.token.firebase.sign_in_provider === 'password') && auth.token.email_verified === true && (!data.exists() || data.val() === auth.uid) && (!newData.exists() || newData.val() === auth.uid)"
  }
}
```

**Important:** these are child-path examples, not complete database rules. Merge them with the existing rules and preserve all other app permissions. Firebase rules grants are additive: a broad `.write` grant on an ancestor can override the protection intended here. Remove or narrow any ancestor write grant that lets arbitrary signed-in users overwrite these registries. Validate and publish the complete rules separately in each Firebase project.

The trusted custom-token bridge signs the existing Single Player UID with the custom claim `esiVerifiedLink=true`. This is not a browser-settable claim. Keep the email-verified condition and both UID-owner checks; do not grant writes based only on the custom provider name.

The two Firebase projects intentionally remain separate. ESI links the same verified email identity into both projects, so each project has its own UID. The Multiplayer UID owns the permanent username; the linked Single Player UID owns its separate leaderboard reservation and score rows. A username change reserves the new name in both databases, updates the existing Single Player rows without changing their UIDs or statistics, then releases the old reservations.

## Existing duplicate leaderboard rows

Do not mass-delete duplicate names or rows. The updated leaderboard code uses the username registry to choose the one canonical row to display when legacy rows share a normalized name. Other legacy rows remain in the database for review and possible account migration. Only merge or delete a legacy row after confirming it belongs to the same Google account; a matching display name alone is not proof.
