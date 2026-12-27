# IB Admission Tracker – GitHub Pages edition

Four application files:
- `index.html` – layout and entry point
- `style.css` – responsive styling
- `app.js` – marks, calculations, university decisions, preparation and UI
- `database.js` – IndexedDB persistence, automatically creates a local database

## Host on GitHub Pages
Upload all four files to the root of a new repository. Enable Pages from the selected branch and root folder in repository Settings → Pages. Open the resulting HTTPS URL. Do not upload personal backup JSON files or credentials.

## Data
Each browser/device stores its own database. Every saved term and application edit is written through the HTML interface to IndexedDB; no database setup or manual file editing. GitHub hosts the app only. It cannot store browser database changes in the repository. Cross-device sync is not included.

Export a JSON backup in Settings and import it into another browser/device, or to migrate from the original standalone file. Keep backups private. If database access is blocked, the app may require a regular browser tab on HTTPS, not a file preview. Avoid using multiple tabs to edit at the same time.

2028 admission details are estimates based on the documented 2027 cycle; verify official university information. No score guarantees an offer.
