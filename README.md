# FORMA — Beyond Products. Experience Design.

A frontend-only, futuristic 3D e-commerce demo built with Next.js. It has a real-time 3D product viewer, a shop with filters and search, cart and wishlist, a **demo-only** checkout and a local demo order history.

> **This is a demo.** There is no backend, database, authentication or payment processing. Checkout never asks for or stores card numbers, CVV, bank details or UPI PINs. All products are fictional.

## Features
- **Home**: animated hero with a 3D model (Pulse Radio R1), featured/new products, categories, newsletter form (validated, demo-only).
- **Shop**: search, category filters, price range, availability, sorting, URL-synced filters, active-filter chips, quick view.
- **Product pages**: 12 fictional products in 5 categories (INR prices). Seven have 3D models (see the table below); the other five show a clearly labelled illustration with per-colour artwork, never a fake 3D model.
- **3D viewer**: constrained orbit and zoom, on-screen rotate/zoom/reset/pause controls, keyboard control (arrow keys, `+`/`-`, `0`), lazy loading, vertical page scroll preserved on touch, reduced-motion support, and a static fallback when WebGL is unavailable or the model fails to load.
- **Cart and wishlist**: quantities (max 10 per line, capped by stock), separate lines per colour and per configuration, drawer + full page, persisted in `localStorage`.
- **Checkout (demo)**: Zod-validated form, delivery options, demo coupons (`FORMA10`, `DEMO500`), simulated payment methods (labels only), review step, demo acknowledgement, confirmation page with a `FORMA-DEMO-…` order id.
- **Demo order history** (`/orders`): read-only list of the last 10 demo orders kept in this browser (id, date, items, configuration, totals). No account exists.
- **Accessibility and responsiveness**: skip link, focus management for drawers/dialogs, labelled controls, mobile menu and filter sheet, checked from 360 px to 1920 px.
- **Error states**: branded 404, route error page, global error page.

## 3D products and release gates

| Product | 3D model | Options besides colour |
|---|---|---|
| Aero One Wireless | Original FORMA model, built in code | Ear cushions |
| Nimbus ANC | Original FORMA model, built in code | Headband |
| Halo Studio (sold out) | Original FORMA model, built in code | Metal finish, Cable |
| Orbit S2 | Original FORMA model, built in code | Strap, Case size, Watch face |
| Vector Band | Original FORMA model, built in code | Band size, Screen |
| Pulse Radio R1 | Licensed BoomBox GLB (CC0) | none enabled |
| Stride Variant S1 | Licensed Materials Variants Shoe GLB (CC BY 4.0), 3 colourways | none enabled |
| Apex Runner, Monolith Mini, Grid Deskmat, Lumen Desk Lamp, Dock One | none (illustration) | none |

**Release gates** live in `src/lib/models.ts`:
- `REVIEWED_PROCEDURAL`: ids of code-built models that have been visually reviewed and tested. A model not in this set is never rendered, even if its product data names one.
- `OPTIONS_READY`: product slugs whose extra options are implemented in 3D and tested. Options of any other product are hidden everywhere (page, quick view, cart, orders).

Pulse Radio R1 and Stride Variant S1 define a "Surface finish" option in their product data, but it is **disabled** by the gate because it is not implemented in 3D. Do not add them to `OPTIONS_READY` until it is.

The watch and band screens show **fixed sample values**, labelled "Sample data" on the product pages. They are not live readings.

## Screenshots (earlier build)
Preserved from the project's first GitHub commit; they show an earlier version of the UI (before the 3D configurators and order history were added).

| | |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Shop](docs/screenshots/shop.png) |
| ![3D viewer](docs/screenshots/product-3d.png) | ![Colour variants](docs/screenshots/product-variants.png) |
| ![Cart](docs/screenshots/cart.png) | ![Checkout](docs/screenshots/checkout1.png) |

## Technology stack
Next.js 16.5.1 (App Router) · React 19.3.1 · TypeScript (strict) · Tailwind CSS 3.4 · three 0.187 · @react-three/fiber 9.8.2 · @react-three/drei 10.7.9 · Framer Motion 12 · Zustand 5 (persist) · Zod 4 · lucide-react. Exact versions are pinned in `package.json`. Test-only dev dependencies: Playwright 1.63.0, pngjs, axe-core.

## Requirements
Node.js 20.9 or newer (the `engines` field; developed and verified on Node 22) and npm 10+.

## Setup
```bash
npm ci          # installs the exact versions from package-lock.json
npm run dev     # http://localhost:3000
```
Production:
```bash
npm run build
npm start       # http://localhost:3000   (PORT=3100 npm start to change the port)
```

### Configuration
No environment variables are required. One is optional:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public origin (e.g. `https://your-host.example`) used for `metadataBase`, Open Graph/Twitter image URLs, `robots.txt` and `sitemap.xml`. Defaults to `http://localhost:3000`; set it at build time once the deployment host is chosen. No production URL is assumed. |

## Commands
| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint (flat config, Next core-web-vitals + TypeScript) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run art` | Regenerate the per-colour SVG product illustrations |
| `npm run test:install-browser` | One-off: download Playwright's Chromium |
| `npm run test:e2e` | Run all browser regression suites |
| `npm run test:s16` (any `s1`…`s17`) | Run a single suite |

## Testing
The regression suites are Playwright scripts in `tests/` (17 suites; `tests/lib.js` is the shared harness, `tests/run.js` the runner). They drive headless Chromium with software WebGL against a **production build**.

```bash
npm ci
npm run test:install-browser      # once (on Linux you may also need: npx playwright install-deps chromium)
npm run build
PORT=3100 npm start &             # the suites expect http://localhost:3100 by default
npm run test:e2e                  # all suites; exits non-zero on any failure
npm run test:s16                  # one suite
node tests/run.js s2_3d s9_cards_quickview   # a chosen few
```
To test another address set `FORMA_BASE_URL` (for example `FORMA_BASE_URL=http://localhost:3000`). Screenshots and result JSON are written to `tests/shots/` and `tests/results/` (git-ignored). A full run takes roughly 30 minutes on software rendering. Suites share nothing, so a failing one can be re-run alone.

Suites: s1 home/shop · s2 3D viewer controls · s3 cart/wishlist/checkout · s4 WebGL and load-failure fallbacks · s5 shoe colourways · s6 navigation and accessibility (axe-core) · s7 responsive · s8 Aero One · s9 cards/quick view · s10 orders · s11 illustration assets · s12 Phase 1 fixes · s13 Nimbus ANC · s14 Halo Studio · s15 Orbit S2 · s16 Vector Band · s17 order history page.

## Project structure
```
src/
  app/            Routes: / , /shop , /product/[slug] , /cart , /checkout , /order-success , /orders ,
                  404, error, global-error, icon, Open Graph/Twitter image, robots, sitemap
  components/
    three/        ModelCanvas (R3F scene, lazy), ThreeViewport (DOM wrapper, toolbar, fallbacks), error boundary
      models/     Code-built models: Headphones.tsx, Wearables.tsx, registry.tsx, kit.tsx
    home/ shop/ product/ cart/ wishlist/ checkout/ orders/ layout/ ui/ providers/
  data/products.ts   Fictional catalogue (colours, model mapping, options, credits)
  store/          Zustand stores: cart, wishlist, orders, ui — persisted with skipHydration
  hooks/ lib/     Pricing, shop filtering, Zod schemas, order ids, release gates (models.ts), site URL (site.ts)
  fonts/          Self-hosted woff2
public/models/    boombox.glb, shoe.glb
public/images/products/   Generated SVG illustrations
scripts/generate-product-art.mjs
tests/            Playwright regression suites + harness
```
Design notes:
- **Hydration safety:** persisted stores use `skipHydration` and a `StoreHydrator` with a `useHydrated()` gate.
- **3D is lazy:** `next/dynamic` (`ssr: false`); `.glb` files are requested only on pages that use them.
- **Browser storage keys:** `forma-cart-v1`, `forma-wishlist-v1`, `forma-ui-v1`, `forma-demo-orders-v1`.
- **Frontend-only:** no API routes, no external services at runtime.

## 3D model credits and licences
- **BoomBox** — © 2017 Microsoft, CC0 1.0, via Khronos glTF-Sample-Assets.
- **Materials Variants Shoe** — © 2021 Shopify, **CC BY 4.0**, via Khronos glTF-Sample-Assets. Textures were resized/compressed for the web; this attribution is shown in the footer and under the viewer and must be kept.
- **Aero One Wireless, Nimbus ANC, Halo Studio, Orbit S2, Vector Band** — original FORMA models built in code, no third-party assets.
- Fonts: Space Grotesk and Inter (SIL OFL 1.1).

Full details: [ATTRIBUTIONS.md](ATTRIBUTIONS.md). No licence has been selected for the FORMA source code.

## Known limitations
- Tests use software rendering; real-GPU performance and off-screen render pausing are untested.
- Touch gestures were simulated, not tested on real phones or iOS Safari. Only Chromium was tested (no Firefox/Safari).
- No manual screen-reader testing (automated axe-core only).
- The external attribution links were not fetched during testing.
- Five products have no 3D model yet, and Pulse Radio / Stride "Surface finish" options are intentionally disabled.
- Order history keeps the last 10 demo orders in this browser only; clearing site data removes it.
- `sitemap.xml`/`robots.txt` use `http://localhost:3000` until `NEXT_PUBLIC_SITE_URL` is set.
- Library warning: `THREE.Clock` is deprecated (from R3F 9.8.2 with three 0.187); harmless.
