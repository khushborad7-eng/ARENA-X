# ARENA X — Cinematic 3D Stadium Experience & Premium Sports Ticketing

**Tagline:** *THE FUTURE OF LIVE SPORTS.*

ARENA X is a production-quality, single-page interactive sports stadium showcase and frontend ticketing demonstration built strictly with **HTML5, CSS3, Bootstrap 5, Tailwind CSS, and Vanilla JavaScript**.

---

## Project Structure

```text
arena-x/
├── index.html
├── signin.html            # Frontend-only Member Sign In & Demo Pass page (localStorage, no backend)
├── css/
│   ├── tailwind.css       # Pre-compiled static Tailwind utility layer (no Play CDN console warning)
│   ├── style.css          # Core design tokens, layout, glassmorphism, seating, booking & modals
│   ├── lighting.css       # Volumetric spotlights, fog layers, lens flares, mouse halo & presets
│   ├── animations.css     # Keyframes, staggered reveals, reduced-motion support
│   └── responsive.css     # Desktop, tablet & mobile breakpoints
├── js/
│   ├── main.js            # Preloader, sticky navbar, scrollspy, mouse light, magnetic buttons, contact modal
│   ├── auth.js            # Frontend-only demo Sign In / Create Demo Pass session (localStorage)
│   ├── scroll.js          # 90-frame scroll-controlled camera engine with sliding-window frame caching
│   ├── lighting.js        # Interactive lighting preset rig, intensity slider & Canvas particle engines
│   ├── stadium.js         # 3D CSS perspective stage, angle switcher, hotspots, tilt cards & stat counters
│   ├── seating.js         # Interactive SVG stadium seating diagram & section inspector
│   └── booking.js         # Event quick-view modal & 5-step frontend booking configurator + digital pass
├── assets/
│   ├── images/            # High-resolution 16:9 stadium visuals (8 files)
│   ├── frames/            # 90 pre-rendered scroll sequence frames (frame_001.jpg .. frame_090.jpg)
│   ├── icons/             # Custom geometric SVG brand mark & hospitality icons
│   ├── videos/            # Reserved for optional MP4 clips (see Asset Generation Notes below)
│   └── fonts/             # Typography loaded via Google Fonts (Orbitron, Space Grotesk, Inter) with system fallbacks
└── README.md
```

---

## Running Locally (VS Code Live Server)

1. Open the `arena-x/` folder in **Visual Studio Code**.
2. Install or enable the **Live Server** extension (`ritwickdey.LiveServer`).
3. Right-click `index.html` and choose **"Open with Live Server"**, or click **Go Live** in the bottom-right status bar.
4. Your browser will open at `http://127.0.0.1:5500/index.html` (or your configured port).

*(You can also serve the folder using any static HTTP server such as `ruby -run -e httpd . -p 8080` or `npx serve .`)*

---

## Visual Asset Notes

- **Original AI-Generated Stadium Visuals (`assets/images/`):**
  - `hero-stadium.jpg`
  - `stadium-closeup.jpg`
  - `stadium-aerial.jpg`
  - `stadium-entrance.jpg`
  - `crowd-experience.jpg`
  - `premium-seating.jpg`
- **Derived Architectural Perspectives (`assets/images/`):**
  - `arena-interior.jpg` and `ticket-experience.jpg` were derived from the generated stadium originals using macOS `sips` after the image-generation quota limit (`RESOURCE_EXHAUSTED`) was reached after 6 generations.
- **Scroll Sequence Frames (`assets/frames/`):**
  - Video generation tools were not available in the build environment (`assets/videos/` has no generated MP4 files). Per specification, no placeholder/broken `<video>` paths were added; instead, `assets/frames/frame_001.jpg` through `frame_090.jpg` provide a 90-frame pre-rendered camera journey rendered on HTML5 `<canvas>` with sliding-window preloading and `requestAnimationFrame` damping, paired with multi-layer CSS 3D lighting and Canvas particles in the Hero.

---

## Demonstration Disclaimer

All ticket pricing, seat availability counts, event dates, booking pass codes, and concierge inquiries are **frontend demonstrations only**. No payment gateway, backend API, or database is connected.
