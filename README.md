# IBStudy v3.1 — GitHub-only personal tracker

The public repository contains application code only. The private repository
`samkarikalan/IBStudy-Data` holds `tracker.json` on its default branch.
The application does not use IndexedDB, localStorage, sessionStorage, caches,
cookies, or offline persistence for student data. LocalStorage is used only
for the access token if Remember this device is enabled. No Cloudflare or Supabase.

## First setup

1. Create a **private** repository named IBStudy-Data, initialize with a README.
2. Create a fine-grained personal access token in GitHub settings restricted
   to that repository only, Contents: Read and write. Metadata: Read is automatic.
3. Open the app at https://samkarikalan.github.io/IBStudy/ and paste the token.
   Leave Remember this device checked on your own trusted device for automatic
   connection on future launches, or uncheck for memory-only access. The token
   is not encrypted by the app and may be accessible to other scripts on the
   same website origin. Never paste it into chat or commit it anywhere. Settings
   has Disconnect & forget token; it does not modify the GitHub database.
   An expired or revoked token needs replacement; temporary failures support retry.
4. If the repository has no tracker.json, explicitly initialize the database.
   If it already exists, the app loads it, never resets it.
5. Enter marks and wait for the saved-to-GitHub status before closing.

GitHub checks the last read file SHA on a write. Stale concurrent edits fail;
export pending changes if needed, then reconnect and merge the backup.
Never force-push or delete database history. Mark IDs cannot be removed by
the app; archive marks instead. The Data Protection module shows recent
GitHub commits and supports recovering marks as archived copies. The app can
export a manual emergency JSON backup, but does not save it automatically.
Avoid simultaneous edits on two devices.

Prior browser-only releases cannot automatically be read by this app. This
release neither opens nor removes the old browser DB. If you entered marks
in an old release, export using that release and merge privately after
connecting. Do not upload a personal backup to the public code repository.

## Release rules

Keep app code and data repos independent. Never change the database path,
reset existing data, or silently overwrite a record on load error. Preserve
term IDs and allow only non-destructive schema changes. No credentials in
code or in Git history. Do not make the data repository public. If a token
expires, generate a replacement restricted to the private data repository.
Do not start entering data until an actual save and subsequent read have
been tested on the private repository.
