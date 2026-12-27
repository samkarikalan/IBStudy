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

## Version 2.0 — mobile guide foundation

Eight card-based modules: My Academics, My Progress, University Finder, Entrance Exams, Admission Guide, My Applications, My Preparation and Settings. University Manager is under Settings.

Upload all four application files together, replacing the old files at the same GitHub Pages URL. Database name, structure and record key are unchanged; previous data remains in the browser at the same origin. Export a backup before replacing files.

University Finder can compare latest grades or predicted/final grades. It sorts by benchmark status and recorded score gaps, not admission probabilities. Unknown criteria stay unassessed. Through University Manager, add programs or edit numerical and text criteria, source dates and official links. Only enter mandatory criteria where they are truly mandatory for this student's route; optional or alternative test scores should remain blank.

Application tracking starts when a program is shortlisted. Existing application notes and deadlines are preserved. Use Settings to export backups including university criteria and applications. No server synchronization or automatic university data refresh is included.
