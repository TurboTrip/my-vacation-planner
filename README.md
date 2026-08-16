# Station Brands

Internal ops dashboard + public marketing site for Station Brands, a pre-launch
vending machine startup in Bahrain.

## File structure

```
.
├── README.md          — this file
├── db.js              — shared backend connector (Firebase Realtime Database over REST)
├── ops/
│   └── index.html      — Operations Dashboard (internal)
└── website/
    └── index.html       — Public marketing site
```

Both `ops/index.html` and `website/index.html` are self-contained single files
that load the shared `../db.js` so they read and write the **same** database —
data entered in one is visible in the other, and across any device/browser
once connected.

## 1. Set up a real database (required for cross-device sync)

Without this step, both apps still work — they just fall back to
per-browser `localStorage` and show a "Not connected" status.

1. Go to the [Firebase console](https://console.firebase.google.com/) and create a new project (free tier is enough).
2. In the project, open **Build → Realtime Database** and click **Create Database**. Start in **test mode** for now (see the security note below).
3. Copy the database URL shown at the top of the Realtime Database page. It looks like:
   `https://your-project-id-default-rtdb.firebaseio.com`
4. Open `db.js` and replace the placeholder:
   ```js
   const FIREBASE_DB_URL = "PASTE-YOUR-FIREBASE-DATABASE-URL-HERE";
   ```
   with your real URL, e.g.:
   ```js
   const FIREBASE_DB_URL = "https://your-project-id-default-rtdb.firebaseio.com";
   ```
5. Save, reload both apps. The sync LED in the ops dashboard sidebar should turn green ("Synced").

## 2. Hosting

Both files are static HTML — host them anywhere (GitHub Pages, Netlify,
Vercel, S3, or just open `website/index.html` / `ops/index.html` directly in
a browser). Keep the relative folder structure intact since both files
reference `../db.js`.

Only share the `ops/` link with your team — it has no login of its own
(see security notes below).

## 3. Security — read before sharing the ops link

Firebase "test mode" rules allow **anyone with your database URL** to read
and write all data. That's fine for early development, but before sharing
the ops dashboard link outside the founding team, lock it down. Two options:

**Option A — path secret (quick, low security).**
Add a random unguessable path segment and require it in the URL, e.g. change
`ops` to `ops-8f2a91c3` throughout `ops/index.html`. Not real security, but
stops casual URL guessing.

**Option B — Firebase Anonymous Auth + rules (recommended).**
Enable Anonymous authentication in the Firebase console, add the Firebase
JS SDK to both pages, sign in anonymously on load, and set database rules to
require `auth != null`. This is the proper fix and is a reasonable next
engineering task once the team is ready for it — it is **not implemented
in this codebase yet**.

The confidential-document access code in the ops Document Library (default
`1234`, in `ops/index.html`) is a UX gate only, not real security — anyone
with file/database access can read it in source. Treat it as "don't show
this on a shared screen," not as encryption.

## 4. Known limitations

- Cross-device sync polls the database every 8 seconds — not instant push.
  Can be upgraded later to Firebase's streaming REST endpoint or the JS
  SDK's `onValue()` listener if true real-time push is needed.
- No real authentication anywhere yet (see security section above).
- Demo/seed data (checklist tasks, sample documents, locations, machines,
  SOPs) is inserted automatically the first time the `ops` database key is
  empty. It won't re-insert once real data exists.
- Document uploads are stored as base64 data URLs directly in the database.
  Firebase Realtime Database has a ~10MB practical value-size ceiling per
  node — fine for typical PDFs/contracts, not for large video/media files.

## Ops Dashboard — feature summary

- **Dashboard** — launch-progress %, critical/overdue task counts, documents
  needing review, progress-by-category bars, a clickable "Needs attention"
  list, and a live "For tomorrow" panel.
- **Launch Checklist** — task CRUD with category/status/priority, search and
  filters, custom delete-confirmation modal.
- **Document Library** — CRUD with real file uploads, expiry-date flagging
  (🟢 active / 🟠 expiring ≤30 days / 🔴 expired), date-range filter, search,
  confidential documents gated behind a 4-digit code, in-app file viewer
  with a manual download link, folders managed by double-click.
- **Locations** — CRUD, detail modal with address/map link, contact, and a
  table of assigned machines; search matches location or machine serial.
- **Machines** — CRUD, tracked by serial number
  (`[4 digits]-[category]`, `-1` coffee / `-2` meals / `-3` protein),
  assignable to a location.
- **SOP Library** — accordion of standard operating procedures, each with
  Purpose / Responsible / When / Materials / Steps / Record / If-something-
  goes-wrong / Related documents, editable inline.
- **For Tomorrow** — quick handoff list, mirrored live on the Dashboard.
- **Theme toggle** — light/dark, stored per-device in `localStorage`
  (deliberately not synced).
- **Live sync** — polls the shared database every 8 seconds; manual
  "↻ Sync now" button and a connection-status LED in the sidebar footer.

## Website — feature summary

- Single-page app: Home / About / Products / Find Me / Contact.
- Header CTA changes from "Find A Machine" to "Suggest A Spot" (and scrolls
  to the suggestion form) when already on the Find Me view.
- Find Me pulls live location data from the shared database when connected,
  falling back to demo locations otherwise.
- Contact form and location-suggestion form both write to the shared
  database (`sb_contact_messages`, `sb_suggestions`).
- Gold (`#D4AF37`) / black / white branding with light↔dark theme toggle.

## Suggested next steps

1. Set up the real Firebase project and paste the URL into `db.js`.
2. Implement one of the two security lockdown options before sharing the
   ops link outside the founding team.
3. Consider real authentication if the confidential-document feature needs
   to be more than a UX nicety.
