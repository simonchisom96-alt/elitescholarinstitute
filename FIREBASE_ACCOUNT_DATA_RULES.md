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


## Enforce Google-only, one-owner username reservations

The client now uses Firebase transactions for both username registries. For the transaction to be a real global lock, the Realtime Database rules must also prevent a different UID from overwriting an existing reservation. Merge these children into the existing root `rules` object in the **correct Firebase project**:

### In `leadersboard-7dacc` (Single Player)

```json
"leaderboard_names": {
  "$name": {
    ".read": "auth != null",
    ".write": "auth != null && auth.token.firebase.sign_in_provider === 'google.com' && auth.token.email_verified === true && (!data.exists() || data.child('uid').val() === auth.uid) && newData.child('uid').val() === auth.uid",
    ".validate": "newData.hasChildren(['uid', 'name'])"
  }
}
```

### In `project-76067` (Multiplayer)

```json
"mp_usernames": {
  "$name": {
    ".read": "auth != null",
    ".write": "auth != null && auth.token.firebase.sign_in_provider === 'google.com' && auth.token.email_verified === true && (!data.exists() || data.val() === auth.uid) && newData.val() === auth.uid"
  }
}
```

**Important:** these are child-path examples, not complete database rules. Merge them with the existing rules and preserve all other app permissions. Firebase rules grants are additive: a broad `.write` grant on an ancestor can override the protection intended here. Remove or narrow any ancestor write grant that lets arbitrary signed-in users overwrite these registries. Validate and publish the complete rules separately in each Firebase project.

Google Authentication itself gives a Google provider identity one UID per Gmail **within each Firebase project**. ESI links the same Google credential to both projects because Single Player and Multiplayer currently use separate Firebase projects, so their UIDs are project-specific. The central ESI UID is the shared account anchor; the solo project's Google UID owns its Solo leaderboard row.

## Existing duplicate leaderboard rows

Do not mass-delete duplicate names or rows. The updated leaderboard code uses the username registry to choose the one canonical row to display when legacy rows share a normalized name. Other legacy rows remain in the database for review and possible account migration. Only merge or delete a legacy row after confirming it belongs to the same Google account; a matching display name alone is not proof.
