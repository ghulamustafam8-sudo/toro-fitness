# Toro Fitness — Static Website (Phase 1)

Mobile-first static website for **Toro Fitness** (`A-6, Long Life Bungalows, Block 17, Gulistan-e-Johar, Karachi`).
Built with pure **HTML, CSS, and vanilla JavaScript**, with all content isolated inside `/data/*.json` so Phase 2 can migrate cleanly to **PHP 8 + MySQL**.

> **Build mode:** Page-by-page delivery.  
> **Completed so far:** Foundation + JSON data layer + SEO config + **Page 1: Home (`index.html`)**.

## Folder Structure

```text
toro-fitness/
├── index.html                  # ✅ Page 1: Home (built)
├── programmes/                 # ⏳ Next: Programmes listing + 7 detail pages
├── rooftop-studio.html         # ⏳ Planned
├── timetable.html              # ⏳ Planned
├── pricing.html                # ⏳ Planned
├── trainers.html               # ⏳ Planned
├── transformations.html        # ⏳ Planned
├── calculators.html            # ⏳ Planned
├── quiz.html                   # ⏳ Planned
├── contact.html                # ⏳ Planned
├── vercel.json                 # Clean URLs, caching, security headers
├── robots.txt
├── sitemap.xml
├── data/                       # JSON single source of truth (future MySQL tables)
│   ├── site.json
│   ├── programmes.json
│   ├── timetable.json
│   ├── pricing.json
│   ├── trainers.json
│   ├── transformations.json
│   ├── gallery.json
│   └── faqs.json
└── assets/
    ├── css/
    │   ├── tokens.css          # Colors, glass, typography, spacing tokens
    │   ├── base.css            # Reset, type scale, grain texture, a11y
    │   ├── components.css      # Preloader, nav, buttons, cards, slider, accordion, FAB
    │   └── home.css            # Home page section layouts
    ├── js/
    │   ├── core.js             # JSON loader, WhatsApp helper, tilt cards, magnetic buttons
    │   ├── hero-3d.js          # Lazy-loaded Three.js barbell/dumbbell + ember particles
    │   ├── animations.js       # Preloader, GSAP ScrollTrigger reveals, counters
    │   └── home.js             # Hydrates Home sections from /data/*.json
    └── images/
        └── hero-fallback.jpg   # Static hero visual & WebGL fallback
```

## Run Locally

Because `fetch()` loads `/data/*.json`, serve the folder over HTTP (do not double-click `index.html`):

```bash
cd toro-fitness
python3 -m http.server 8080
# Open http://localhost:8080
```

## Deploy to Vercel

1. Push the `toro-fitness` folder to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import the repository.
3. Keep settings at default static preset:
   - Framework Preset: **Other**
   - Build Command: *(leave empty)*
   - Output Directory: `./`
4. Click **Deploy**.
5. Once live, replace `https://torofitness.pk` in `index.html` (canonical/OG/JSON-LD), `robots.txt`, and `sitemap.xml` with your actual domain.

## Phase 2 Migration (PHP 8 + MySQL)

- Create tables matching each `/data/*.json` file (`programmes`, `timetable_sessions`, `pricing_tiers`, `trainers`, `transformations`, `gallery_items`, `faqs`).
- Serve JSON responses from `/api/*.php`.
- Update one line in `assets/js/core.js`:
  ```js
  dataBase: "/api/"
  ```

## Pre-Launch Checklist (Placeholders to Replace)

- [ ] Confirm exact opening hours (`6:00 AM – 1:00 AM` currently marked as pending confirmation).
- [ ] Replace `PKR X,XXX` placeholder prices in `data/pricing.json`.
- [ ] Replace placeholder stats in `data/site.json`.
- [ ] Add real trainer names, bios, certifications, and portraits in `data/trainers.json`.
- [ ] Confirm final weekly class timetable in `data/timetable.json`.
- [ ] Swap placeholder gallery/rooftop/programme frames with real photography in `assets/images/`.
- [ ] Add consented member transformation photos and verified reviews (none are invented).
