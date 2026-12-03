# Ironstone Meadery — Website Concept

A front-end-only redesign for [Ironstone Meadery](https://www.ironstonemeadery.com/) in Erie, Pennsylvania. The goal was to take the character and story of the original site and give it the polish of a modern craft-beverage brand — without losing the meadery's voice.

The result is a single-page editorial experience built with **HTML, CSS, and vanilla JavaScript**. No frameworks, no build step, no back end.

---

## Run it

Just open `index.html` in a browser.

For the most accurate local preview (and to avoid file:// quirks), serve the folder:

```bash
npx serve .
# or
python -m http.server 8080
```

Then visit `http://localhost:8080`.

> The site loads Google Fonts from a CDN. Everything else is local.

---

## Structure

```
ironstone_meadery/
├── index.html
├── README.md
└── assets/
    ├── favicon.svg
    ├── css/
    │   └── styles.css
    ├── js/
    │   └── main.js
    └── images/
        ├── gallery-yungs.jpg
        ├── hero-pour.jpg
        ├── logo-runic.png
        ├── peek-1.jpg
        ├── peek-2.jpg
        ├── peek-3.jpg
        ├── product-175.jpg
        └── rich.jpg
```

---

## What's included

**Design**
- Dark-meadery / warm-ivory palette with hand-drawn rune details and a Cormorant Garamond + Manrope type pairing.
- Full-screen editorial hero with staggered line reveals, a rotating "slow fermented" seal and subtle parallax.
- Scrolling mead-name marquee.
- Story section with layered photography and animated stats.
- CSS-drawn bottle cards for the mead lineup (no repeated product photos).
- Motion throughout: scroll reveals, counters, hover tilts, image zooms, marquees, animated menu, lightbox transitions.

**Functional details**
- One-time **21+ age gate** (remembered with `localStorage`).
- Filterable mead list (All / Traditional / Fruit & spice / Seasonal), with an accessible pressed state.
- **Live hours** calculated in Erie's time zone (`America/New_York`), including "open now", next opening, and a highlighted "Today" row.
- Gallery lightbox with keyboard arrows, Escape, and swipe support.
- Copy-to-clipboard discount code (`IRONSTONELOVER`) with a toast confirmation.
- Newsletter form with validation and a success state.
- Mobile menu with staggered navigation and body-scroll locking.
- "Back to top" button with a scroll-progress ring.
- Mobile mead carousel with scroll-snap and a swipe hint.

**Accessibility & performance**
- Semantic landmarks, skip link, visible focus styles, labelled controls, and reduced-motion support.
- `prefers-reduced-motion` disables parallax, reveals, marquee and other motion.
- Lazy-loaded gallery and process imagery; responsive `width`/`height` attributes.
- No JavaScript dependencies.

---

## Client notes before launch

- **Ordering** is routed to the existing Vinoshipper shop (`vinoshipper.com/shop/ironstone_meadery`). Update this link if it changes.
- **Newsletter** is a front-end demo: it validates and stores addresses locally only. Connect it to the real email provider/CRM before launch.
- **Age gate** is a UX pattern, not legal advice. If formal age verification is required, replace the local check with a server-side solution.
- **Mead lineup & descriptions** are based on publicly available information and the current bottle lineup. Confirm current availability, tasting notes and names with the meadery — the lineup rotates.
- **Hours and contact details** are pulled from the current site. Hours can shift around events; the site links to Facebook for updates.
- **Imagery** comes from Ironstone Meadery's existing website and public Unsplash photography used as atmosphere. Replace any atmospheric shots with original photography when available.

---

## Content sources

- Business details, story, hours, address, phone, discount code: the existing Ironstone Meadery site and Vinoshipper shop.
- Real photography: Ironstone Meadery.
- Atmospheric photography: Unsplash.
- Icons: custom inline SVG.
