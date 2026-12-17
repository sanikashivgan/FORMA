# FORMA — 3D E-Commerce Experience

**Beyond Products. Experience Design.**

FORMA is a modern 3D e-commerce showcase built with Next.js, React, TypeScript, and Three.js. It combines interactive product visualization with a premium shopping interface.

The project explores how immersive 3D experiences can enhance product discovery, customization, and online shopping interactions.

> **Project Status:** Frontend-focused application under development. Selected products currently have configured 3D models. 3D model coverage is not yet complete across the entire product catalog.

---

## 1. Project Overview

| Detail | Information |
|---|---|
| Project Name | FORMA |
| Category | 3D E-Commerce Web Application |
| Application Type | Frontend-focused demo |
| Framework | Next.js 16 |
| UI Library | React 19 |
| Language | TypeScript |
| 3D Rendering | Three.js |
| React 3D Integration | React Three Fiber |
| 3D Utilities | Drei |
| State Management | Zustand |
| Animations | Framer Motion |
| Styling | Tailwind CSS |
| Testing | Playwright, axe-core |
| Repository | https://github.com/sanikashivgan/FORMA |
| Deployment | Pending |

---

## 2. Key Features

### Interactive 3D Product Experience

- Interactive 3D product visualization for selected products.
- Product rotation and zoom controls.
- Product colour and configuration options where supported.
- Three.js-based 3D rendering.
- React Three Fiber integration.
- Fallback handling for unavailable 3D experiences.

**3D Model Coverage**

3D model integration is currently available only for selected products.

Not every product in the catalog has a dedicated 3D model configured. Additional models and product-specific 3D experiences are planned for future development.

### E-Commerce Functionality

- Product listing and product detail pages.
- Shopping cart.
- Add and remove products.
- Cart quantity management.
- Wishlist functionality.
- Product configuration and customization.
- Checkout interface.
- Order success interface.
- Order history interface.

### User Interface

- Premium, modern visual design.
- Responsive layouts.
- Reusable UI components.
- Product cards and quick-view interactions.
- Navigation and accessibility considerations.
- Animated UI interactions.

### Additional Features

- Custom error handling pages.
- SEO metadata.
- Open Graph and Twitter preview images.
- Sitemap and robots.txt.
- Product artwork and asset attribution documentation.

---

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | Component-based UI |
| TypeScript | Type safety |
| Three.js | 3D rendering |
| React Three Fiber | React integration for Three.js |
| Drei | 3D rendering utilities |
| Zustand | Client-side state management |
| Framer Motion | UI animations |
| Tailwind CSS | Styling |
| Playwright | End-to-end testing |
| axe-core | Accessibility testing |

---

## 4. Project Structure

```text
FORMA/
├── public/
│   ├── images/
│   │   └── products/
│   └── models/
├── scripts/
│   └── generate-product-art.mjs
├── src/
│   ├── app/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── orders/
│   │   ├── product/
│   │   ├── shop/
│   │   └── ...
│   ├── components/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── home/
│   │   ├── layout/
│   │   ├── orders/
│   │   ├── product/
│   │   ├── shop/
│   │   ├── three/
│   │   ├── ui/
│   │   └── wishlist/
│   ├── data/
│   ├── hooks/
│   ├── lib/
│   ├── store/
│   └── types/
├── tests/
├── ATTRIBUTIONS.md
├── package.json
├── next.config.mjs
└── README.md
```

---

## 5. Getting Started

### Prerequisites

- Node.js 20.9 or later.
- npm.
- Git.

### Clone the Repository

```bash
git clone https://github.com/sanikashivgan/FORMA.git
```

### Navigate to the Project

```bash
cd FORMA
```

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### Production Build

```bash
npm run build
npm run start
```

---

## 6. Testing

FORMA includes Playwright-based end-to-end test suites covering:

- Homepage and shop.
- 3D product interactions.
- Shopping and commerce flows.
- 3D fallback behaviour.
- Product colour selection.
- Navigation and accessibility.
- Responsive layouts.
- Additional product experiences.
- Order-related pages.

### Available Commands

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
| Remaining E2E suites | Full results not yet verified |
| Production deployment | Pending |

**Known testing issues:**

- Some 3D model requests fail because of missing or invalid GLB assets.
- Some 3D readiness tests time out.
- A few commerce and fallback tests still fail.
- Further regression testing is required.

These results represent the current local test run, not a complete production verification.

---

## 7. Project Strengths

- Immersive 3D product visualization.
- Modern product-focused UI/UX.
- Next.js and React architecture.
- TypeScript-based development.
- Reusable component structure.
- Interactive shopping cart and wishlist.
- Product customization capabilities.
- Multiple automated E2E test suites.
- SEO and metadata support.
- Extensible structure for future backend integration.

---

## 8. Current Limitations

FORMA is currently a frontend-focused e-commerce demonstration. It is not yet a complete production e-commerce platform.

### 3D Limitations

- Only selected products currently have configured 3D models.
- Not all catalog products have dedicated 3D assets.
- Some GLB model loading requests currently fail.
- Additional model integration and optimization are required.

### Backend Limitations

- No fully integrated backend.
- No verified production database.
- No verified real user authentication.
- No verified server-side order processing.
- No verified inventory management.
- No real payment gateway integration.

### Testing and Deployment Limitations

- Some E2E tests currently fail or crash.
- Full production testing has not been completed.
- Deployment and live URL are pending.

---

## 9. Future Development Roadmap

### Phase 1 — Production Deployment

- Deploy the frontend using Vercel.
- Verify all application routes.
- Fix 3D asset loading issues.
- Test responsive layouts.
- Perform production smoke testing.

### Phase 2 — Complete 3D Product Coverage

- Configure additional product-specific 3D models.
- Improve model loading reliability.
- Optimize model sizes and rendering performance.
- Improve fallback experiences for products without 3D assets.

### Phase 3 — Backend Integration

- Implement secure user authentication.
- Integrate a database.
- Add persistent cart and wishlist.
- Store customer orders.
- Add server-side product and inventory management.
- Implement secure API endpoints.

### Phase 4 — Real E-Commerce Capabilities

- Integrate a payment gateway.
- Implement secure checkout.
- Add order tracking.
- Build product and order administration.
- Implement server-side validation and authorization.

### Phase 5 — Optimization

- Optimize application performance.
- Improve accessibility.
- Expand automated test coverage.
- Improve error handling and monitoring.
- Optimize 3D loading and rendering.

---

## 10. Backend Integration Possibilities

The existing frontend can be extended with a backend without creating a new repository.

Potential backend technologies:

| Technology | Possible Use |
|---|---|
| Supabase | Authentication, PostgreSQL database, storage |
| Firebase | Authentication, Firestore, storage |
| Next.js Route Handlers | Server-side APIs |
| Payment Gateway | Secure payment processing |

Backend selection and integration are planned future improvements, not current implemented features.

---

## 11. License and Asset Attribution

This project includes third-party 3D assets and other resources.

Refer to [ATTRIBUTIONS.md](./ATTRIBUTIONS.md) for creator credits and applicable license information.

Third-party assets may have different licenses. Their respective terms must be followed.

---

## 12. Author

**Sanika Shivgan**

B.Tech — Electronics and Telecommunication Engineering

GitHub: https://github.com/sanikashivgan

Project Repository: https://github.com/sanikashivgan/FORMA

---

*FORMA is a portfolio and learning project exploring immersive 3D product experiences in modern e-commerce.*

