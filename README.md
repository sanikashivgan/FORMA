# FORMA — 3D E-Commerce Experience

**Beyond Products. Experience Design.**

FORMA is a modern, frontend-focused 3D e-commerce showcase built with Next.js, React, TypeScript, and Three.js. It combines interactive 3D product visualization with a premium shopping interface.

The project explores how immersive 3D experiences can improve product discovery, customization, and online shopping interactions.

---

## Project Overview

| Detail | Information |
|---|---|
| Project Name | FORMA |
| Category | 3D E-Commerce Web Application |
| Application Type | Frontend-focused demo |
| Framework | Next.js 16 |
| Library | React 19 |
| Language | TypeScript |
| 3D Rendering | Three.js, React Three Fiber |
| State Management | Zustand |
| Animations | Framer Motion |
| Testing | Playwright, axe-core |
| Styling | Tailwind CSS |
| Repository | https://github.com/sanikashivgan/FORMA |
| Deployment | Pending |

## Key Features

### 1. Interactive 3D Product Experience
- Interactive 3D product visualization.
- Product rotation and zoom controls.
- Product customization and colour selection.
- 3D rendering with Three.js and React Three Fiber.
- Fallback handling for unsupported or unavailable 3D experiences.

### 2. E-Commerce Functionality
- Product listing and product detail pages.
- Shopping cart.
- Add and remove products.
- Cart quantity management.
- Wishlist functionality.
- Product configuration and customization.
- Checkout interface.
- Order success and order history interfaces.

### 3. User Interface
- Modern, premium visual design.
- Responsive layouts for different screen sizes.
- Reusable UI components.
- Product cards and quick-view interactions.
- Navigation and accessibility considerations.

### 4. Additional Features
- Custom error handling pages.
- SEO metadata.
- Open Graph and Twitter preview images.
- Sitemap and robots.txt.
- Product artwork and attribution documentation.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | Component-based UI |
| TypeScript | Type safety |
| Three.js | 3D rendering |
| React Three Fiber | React integration for Three.js |
| Drei | 3D utilities |
| Zustand | Client-side state management |
| Framer Motion | UI animations |
| Tailwind CSS | Styling |
| Playwright | End-to-end testing |
| axe-core | Accessibility testing |

---

## Project Structure

```text
FORMA/
├── public/
│   └── images/
│       └── products/
├── scripts/
│   └── generate-product-art.mjs
├── src/
│   ├── app/
│   ├── components/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── home/
│   │   ├── layout/
│   │   ├── orders/
│   │   ├── product/
│   │   ├── shop/
│   │   ├── three/
│   │   └── wishlist/
│   ├── data/
│   ├── hooks/
│   ├── lib/
│   ├── store/
│   └── types/
├── tests/
├── package.json
├── next.config.mjs
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 20.9 or later.
- npm.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/sanikashivgan/FORMA.git
```

### 2. Navigate to the Project

```bash
cd FORMA
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### 5. Production Build

```bash
npm run build
npm run start
```

---

## Testing

FORMA includes Playwright-based end-to-end test suites covering:

- Homepage and shop.
- 3D product interactions.
- Shopping and commerce flows.
- 3D fallback behaviour.
- Product colour selection.
- Navigation and accessibility.
- Responsive layouts.
- Additional product and order experiences.

Available commands:

```bash
npm run typecheck
npm run lint
npm run build
npm run test:e2e
```

### Current Validation Status

| Validation | Status |
|---|---|
| TypeScript | Passed |
| ESLint | Passed |
| Production Build | Passed |
| E2E S1 | 44/44 passed |
| E2E S2 | Suite crashed due to 3D readiness timeout |
| E2E S3 | 58/59 passed |
| E2E S4 | 14/18 passed |
| Other E2E suites | Full results pending |

**Known limitations:** Some 3D model requests currently fail, including missing or invalid GLB assets. These issues require investigation before claiming full production readiness.

The test results above are from the current local test run, not a complete production test report.

---

## Strengths

- Immersive 3D product visualization.
- Strong visual presentation and product-focused UI.
- Modern React and Next.js architecture.
- TypeScript-based development.
- Reusable component structure.
- Client-side shopping interactions.
- Multiple end-to-end test suites.
- SEO and metadata support.
- Expandable architecture for future backend integration.

## Current Limitations

- No fully integrated backend yet.
- No verified production database.
- No verified real user authentication.
- No verified real payment gateway.
- No verified server-side order processing.
- Current cart, wishlist, and order behaviour should not be represented as production-grade persistent commerce without further verification.
- Some 3D assets have loading issues.
- A portion of the E2E tests still fail or crash.
- Production deployment and live URL are pending.

FORMA is currently a frontend-focused e-commerce demonstration, not a complete production commerce platform.

---

## Future Improvements

### Phase 1 — Production Deployment
- Deploy using Vercel.
- Verify all pages on the production URL.
- Fix 3D asset loading and fallback issues.
- Perform production smoke testing.

### Phase 2 — Backend Integration
- Add secure user authentication.
- Integrate a database.
- Implement persistent cart and wishlist.
- Store customer orders.
- Add server-side product and inventory management.

### Phase 3 — Real E-Commerce Capabilities
- Integrate a payment gateway.
- Implement secure checkout.
- Add order tracking.
- Add admin/product management.
- Implement server-side validation and authorization.

### Phase 4 — Optimization
- Optimize 3D models and assets.
- Improve loading performance.
- Strengthen accessibility.
- Expand automated test coverage.

---

## License and Asset Attribution

This project includes third-party 3D assets. Refer to [ATTRIBUTIONS.md](./ATTRIBUTIONS.md) for their respective creators and license information.

Do not assume all third-party assets are covered by the same license.

---

## Author

**Sanika Shivgan**

B.Tech — Electronics and Telecommunication Engineering

GitHub: https://github.com/sanikashivgan

---

*FORMA is a learning and portfolio project exploring immersive 3D experiences in modern e-commerce.*
