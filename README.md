# PhysXpo: Virtual Exhibition Room (GitHub Pages)

A clean, lightweight, academic **Virtual Exhibition Room** for **Physics (23IM/IL102)** at the **Department of Physics, PSG Institute of Advanced Studies, Coimbatore**, built for **GitHub Pages** (`https://sebind.github.io/physxpo/`). Simply drop each student team's folder into `projects/`, push to GitHub, and GitHub Actions automatically builds, verifies, and publishes every virtual project room.

---

## Folder Structure for Student Projects

Everything you collect from your 7–8 student teams goes inside the top-level **`projects/`** folder:

```text
projects/
├── exhibition.json         # Event title, subtitle, department, institute, mentor & Q&A widget ID
├── _template/              # Blank template folder (ignored automatically by build)
│   └── project.json
├── booth-01/               # One folder per student team (any folder name works!)
│   ├── project.json        # Team name, student names & roll numbers, title, abstract, video link
│   ├── poster.png          # Auto-detected (.png, .jpg, .webp, or .pdf)
│   └── demo.mp4            # Optional local video (<95 MB) — or put a YouTube/Drive link in project.json
├── booth-02/
│   ├── project.json
│   └── poster.pdf
└── ...
```

### How to Add a New Team (30 Seconds)
1. Copy `projects/_template/` to a new folder, e.g. `projects/booth-04/`.
2. Edit `projects/booth-04/project.json` with the team's details:
   - `boothNumber`, `teamName`, `projectTitle`, `topicTag`, `abstract`
   - `members`: list of `{ "name": "...", "rollNo": "...", "isLead": true }`
   - `videoUrl`: paste a **YouTube** or **Google Drive** video link — **or** omit `videoUrl` and simply drop `demo.mp4` (or `.webm`) inside `projects/booth-04/`!
3. Drop the team's poster (`poster.png`, `poster.jpg`, `poster.webp`, or `poster.pdf`) into `projects/booth-04/`.
4. Commit and push to GitHub (`main`) — GitHub Actions automatically updates your live exhibition!

---

## Visitor Features
- **Exhibition Hall (`/`)**: Search by project title, team name, abstract, student name, or roll number; filter by research track; select any booth to enter its room.
- **Virtual Booth Rooms (`/projects/<folder-name>/`)**:
  - Zoomable, fullscreen-capable **Poster Viewer** (images & PDFs) with download button.
  - **Demo Video Player** supporting local `.mp4`/`.webm` files, YouTube embeds, and Google Drive video embeds.
  - Structured student team roster (Names & Roll Numbers), abstract, and Applaud button.
  - **Visitor Q&A / Comments**: Supports free zero-login guest comments via **[Cusdis](https://cusdis.com)** (visitors only enter their Name) or **Giscus** (GitHub Discussions), configured in `projects/exhibition.json`.
- **Social Sharing**: 1-click invite buttons for **WhatsApp**, **LinkedIn**, **Facebook**, plus a built-in `1080×1920` **Instagram Story / QR Invite Card** PNG generator for both the hall and every individual project room.

---

## Enable GitHub Pages Deployment
1. Push this repo to GitHub (`main` branch).
2. In GitHub, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. [.github/workflows/deploy.yml](.github/workflows/deploy.yml) automatically runs `npm run build` (which syncs `./projects/` and exports `./out/`) and deploys to `https://<username>.github.io/<repo-name>/`.

### Enable Free Multi-Visitor Q&A (Cusdis)
1. Sign up free at [cusdis.com](https://cusdis.com) and add your GitHub Pages site.
2. Copy your `data-app-id`.
3. In `projects/exhibition.json`, set `"provider": "cusdis"` and paste `"cusdisAppId": "<your-id>"`, then push to `main`.

---

## Local Commands

```bash
npm install
npm run dev        # Sync ./projects/ and run locally at http://localhost:3000
npm run build      # Sync ./projects/ and export static GitHub Pages bundle to ./out
npm run verify     # Verify all static rooms, OG tags, and synced media in ./out
```
