# KODE — Brand Manager Day Journal

A voice-first day journal showcase for pharma brand managers — *speak your day, and KODE files KPIs, approvals, decisions, and follow-ups automatically.*

---

## Pages & Navigation

All three views share a consistent footer bar (`Home | Start for Free | Enterprise Pricing | See How It Works`) using client-side hash routing:

| Route | Page | Highlights |
| --- | --- | --- |
| `#` (default) | **Home** | Official KODE crest, vertical app demo video (paused on load with centered Play button), `1 · Speak` / `2 · Review` / `3 · Saved` step tabs and gold **K · O · D · E** pillar buttons synced to video timestamps, animated crowing-rooster skyline background video, and rooster crow audio on load/click (stops when the demo video plays). |
| `#start-for-free` | **Start for Free** | Titanium smartphone mockup presenting the **Free Tier Overview** (`2 Dedicated Workspaces`, `Unlimited Voice Capture`, `PDF & Text Export`, `Isolated Data`) over an animated dawn rooftop background video with unmuted-first autoplay and a top-right mute/unmute toggle. |
| `#enterprise-pricing` | **Enterprise Pricing** | Full-bleed animated twilight courtyard background video featuring **Natu Kodi Cabin**, **Sonali Cabin**, and **Boilers Cabin**. On desktop, glowing gold talking bubbles and connector lines track each cabin roof peak across the camera tilt; on smaller screens, numbered roof pins and tappable pricing cards keep every option accessible. Selecting any cabin opens a validated **Enterprise Inquiry** modal (`Name`, `Company`, `Designation`, `Location`, `Email ID`, `Phone Number`) saved to `localStorage`. |
| External link | **See How It Works** | Opens `https://kpharma.icraftyourthoughts.workers.dev/#01` in a new tab. |

---

## Getting Started

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server on port `3000` (`--host=0.0.0.0`) |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Remove `dist` and `server.js` |

---

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** icons

---

## Project Structure

```text
├── index.html                                # Fonts (Playfair Display, DM Sans, IBM Plex Mono) & meta tags
├── metadata.json                             # App name and description
├── public/
│   └── assets/aistudio/                      # Uploaded logo, demo video, rooster audio, and background videos
└── src/
    ├── App.tsx                               # Hash router, Home page, demo video chapter sync & rooster audio
    ├── index.css                             # Theme tokens and CSS animations (respects prefers-reduced-motion)
    ├── types/kode.ts                         # KODE pillar definitions and types
    ├── assets/images/                        # Widescreen twilight skyline & rooftop plates
    └── components/
        ├── KodeVisuals.tsx                   # Official KodeCrest crop & Home DawnSkylineBackdrop
        ├── StartForFreePage.tsx              # Free Tier Overview smartphone card & animated rooftop backdrop
        └── EnterprisePricingPage.tsx         # Full-bleed courtyard video, roof-tracked bubbles & inquiry modal
```

---

## Notes

- **Demo video chapters (`src/App.tsx`)**:
  - Steps: `1 · Speak` (`12s`), `2 · Review` (`41s`), `3 · Saved` (`48s`)
  - Pillars: `K` (`24s`), `O` (`28s`), `D` (`33s`), `E` (`37s`)
- **Enterprise inquiries**: Validated client-side and stored in browser `localStorage` under `kode_enterprise_inquiries_v1`.
- **Audio autoplay**: Background videos on **Start for Free** and **Enterprise Pricing** attempt unmuted autoplay first and gracefully fall back to muted playback with a top-right mute/unmute toggle if blocked by browser autoplay policies. The **Home** page rooster crow audio triggers on load and on first user interaction when autoplay is blocked, and can be replayed by clicking the rooster.
- **Reduced motion**: Keyframe animations (bubble entrance, floating motion, connector glow/pulse) respect `prefers-reduced-motion`.
