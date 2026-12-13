# FORMA — Beyond Products. Experience Design.

A frontend-only, futuristic 3D e-commerce demo built with Next.js. It has a real-time 3D product viewer (real licensed `.glb` models), a shop with filters and search, cart and wishlist, and a **demo-only** checkout.

> **This is a demo.** There is no backend, database, authentication or payment processing. Checkout never asks for or stores card numbers, CVV, bank details or UPI PINs. All products are fictional.

## Features
- **Home**: animated hero with a live 3D model (Pulse Radio R1), featured/new products, categories, newsletter form (validated, demo-only).
- **Shop**: search, category filters, price range, availability, sorting (relevance/price/newest/popular), URL-synced filters, active-filter chips, quick view.
- **Product pages**: 12 fictional products in 5 categories (INR prices). Two have real 3D models:
  - Pulse Radio R1 (BoomBox model).
  - Stride Variant S1 (shoe with three genuine material variants: Beach, Midnight, Street). Selecting a colour swaps the shoe's upper material in the model.
  - Other products show a labelled illustration with per-colour artwork — never a fake 3D model.
- **3D viewer**: constrained orbit and zoom, on-screen rotate/zoom/reset/pause controls, keyboard control, lazy loading, vertical page scroll preserved on touch, reduced-motion support, and a static fallback when WebGL is unavailable or the model fails to load (with Retry).
- **Cart and wishlist**: quantities (max 10 per line), separate lines per colour, drawer + full page, persisted in `localStorage`, empty states.
- **Checkout (demo)**: Zod-validated form, delivery options, demo coupons (`FORMA10`, `DEMO500`), simulated payment methods (labels only), review step, demo acknowledgement, confirmation page with a `FORMA-DEMO-…` order id.
- **Accessibility and responsiveness**: skip link, focus management for drawers/dialogs, labelled controls, mobile menu and filter sheet, tested from 360 px to 1920 px.

## Technology stack
Next.js 16.5.1 (App Router) · React 19.3.1 · TypeScript (strict) · Tailwind CSS 3.4 · three 0.187 · @react-three/fiber 9.8.2 · @react-three/drei 10.7.9 · Framer Motion 12 · Zustand 5 (persist) · Zod 4 · lucide-react. Exact versions are pinned in `package.json`.

## Requirements
Node.js 20.9+ (developed and verified on Node 22) and npm 10+.

## Installation and local setup
```bash
npm ci          # installs the exact versions from package-lock.json
npm run dev     # http://localhost:3000
```

## Commands
| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build (run `npm run build` first); `PORT=3100 npm start` to change the port |
| `npm run lint` | ESLint (flat config, Next core-web-vitals + TypeScript) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run art` | Regenerate the per-colour SVG product illustrations in `public/images/products` |

## Project structure
```
src/
  app/            Routes: / , /shop , /product/[slug] , /cart , /checkout , /order-success , 404, layout, global CSS
  components/
    three/        ModelCanvas (R3F scene, lazy), ThreeViewport (DOM wrapper, toolbar, fallbacks), error boundary
    home/ shop/ product/ cart/ wishlist/ checkout/ layout/ ui/ providers/
  data/products.ts   Fictional catalogue (colours, model + variant mapping, credits)
  store/          Zustand stores: cart, wishlist, orders, ui — persisted with skipHydration
  hooks/          useHydrated, useDialog, useAddToCart, useSelectedColor, …
  lib/            Pricing, shop filtering/URL parsing, Zod schemas, order ids, WebGL detection, formatting
  fonts/          Self-hosted woff2
public/
  models/         boombox.glb, shoe.glb
  images/products/  Generated SVG illustrations
scripts/generate-product-art.mjs
```
Key design points:
- **Hydration safety:** persisted stores use `skipHydration` and a `StoreHydrator`, with a `useHydrated()` gate, so server HTML never depends on `localStorage`.
- **3D is lazy:** `next/dynamic` (`ssr: false`); `.glb` files are only requested on pages that use them. The canvas renders on demand, not continuously, unless auto-rotating and visible.
- **Model colours:** `KHR_materials_variants` is applied by swapping mesh materials from the glTF's own variant mappings.
- **Frontend-only:** no API routes, no environment variables, no external services at runtime.

## 3D model credits and licences
- **BoomBox** — © 2017 Microsoft, CC0 1.0 (public domain), via Khronos glTF-Sample-Assets.
- **Materials Variants Shoe** — © 2021 Shopify, **CC BY 4.0**, via Khronos glTF-Sample-Assets. Textures were resized/compressed for the web; this attribution is displayed in the footer and under the viewer and must be kept.
- Fonts: Space Grotesk and Inter (SIL OFL 1.1).

Full details: [ATTRIBUTIONS.md](ATTRIBUTIONS.md).

## Testing summary
Automated browser tests (Playwright, headless Chromium, against the production build served by `next start`), final run on one fresh build:

| Suite | Passed |
|---|---|
| Home + shop | 44 / 44 |
| 3D viewer | 40 / 40 |
| Cart, wishlist, checkout | 59 / 59 |
| WebGL / load-failure fallbacks | 18 / 18 |
| Shoe colourways | 17 / 17 |
| Navigation + accessibility (axe-core) | 78 / 78 |
| Responsive / mobile | 164 / 164 |
| **Total** | **420 / 420** |

Also: TypeScript and ESLint clean, production build succeeds, `npm audit` reported 0 vulnerabilities at the time of the run. The test scripts are not included in this package.

## Known limitations
- 3D tests used software rendering; real-GPU performance and the off-screen render-pause behaviour are untested.
- Touch gestures were simulated, not tested on real phones or iOS Safari. Only Chromium was tested (no Firefox/Safari).
- No manual screen-reader testing (automated axe-core only).
- The external attribution links were not fetched during testing.
- One earlier run of the "retry after network recovers" fallback test failed once for an undetermined reason and passed in all later runs.
- Under reduced motion, server-rendered headline words may sit offset for a moment before hydration.
- Library warning: `THREE.Clock` is deprecated (comes from R3F 9.8.2 with three 0.187); harmless.
- No licence has been selected for the FORMA source code.
- Only two products have 3D models; the rest use illustrations by design.
