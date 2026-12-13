# FORMA — 3D E-Commerce Experience

A futuristic 3D e-commerce storefront built with Next.js, React Three Fiber, Three.js, and Tailwind CSS.

FORMA combines interactive 3D product visualization, product customization, responsive shopping experiences, and smooth UI interactions.

> **Project:** Frontend-only e-commerce showcase  
> **Framework:** Next.js 16  
> **Status:** Production build successful  
> **Checkout:** Demo only — no real payments are processed.

---

## Screenshots

### 01. Homepage — Immersive 3D Experience

![FORMA Homepage](docs/screenshots/home.png)

### 02. Shop — Product Discovery

![FORMA Shop](docs/screenshots/shop.png)

### 03. Product Viewer — Interactive 3D Model

![FORMA 3D Product Viewer](docs/screenshots/product-3d.png)

### 04. Product Customization — Shoe Colour Variants

![FORMA Product Colour Variants](docs/screenshots/product-variants.png)

### 05. Shopping Cart — Product and Quantity Management

![FORMA Shopping Cart](docs/screenshots/cart.png)

### 06. Checkout — Customer and Delivery Details

![FORMA Checkout Step 1](docs/screenshots/checkout1.png)

### 07. Checkout — Order Review and Confirmation

![FORMA Checkout Step 2](docs/screenshots/checkout2.png)

---

## Overview

FORMA is a modern e-commerce frontend concept that explores how interactive 3D visualization can improve digital product presentation.

Rather than relying only on static product images, users can explore interactive 3D models, customize product appearances, manage a shopping cart, and experience a multi-step checkout flow.

The project focuses on:

- Immersive 3D product visualization.
- Modern and responsive UI/UX.
- Interactive product customization.
- Client-side shopping workflows.
- Accessibility and mobile usability.
- Graceful 3D loading and rendering fallbacks.

## Key Features

### Interactive Shopping

- Product catalogue with 12 products across 5 categories.
- Product search and category filtering.
- Price range and availability filters.
- Multiple sorting options.
- URL-synchronized filters and deep links.
- Product quick-view interactions.

### 3D Product Visualization

- Interactive 3D models using Three.js and React Three Fiber.
- GLB model loading.
- Mouse, touch, and keyboard interactions.
- Rotate, zoom, and reset controls.
- Camera constraints.
- Loading and error states.
- Retry functionality.
- WebGL fallback handling.

### Product Customization

- Interactive shoe colour variants.
- Real-time material colour updates.
- Persistent selected colour.
- Product-specific visual presentation.

Some products use SVG illustrations instead of 3D models. These are identified as illustrations in the interface.

### Cart and Wishlist

- Add and remove products.
- Quantity management.
- Separate cart items for different colour variants.
- Automatic subtotal and total calculations.
- Cart drawer and badge.
- Cart persistence after refresh.
- Wishlist management and persistence.

### Demo Checkout

- Multi-step checkout workflow.
- Customer and delivery form validation.
- Delivery fee calculation.
- Demonstration coupon codes:
  - `FORMA10`
  - `DEMO500`
- Order review and confirmation.

**Important:** Checkout is a demonstration only. No real payment processing takes place. The application does not collect card numbers, CVV, UPI PINs, or bank credentials.

### Responsive UI/UX

- Mobile-first responsive layouts.
- Desktop, tablet, and mobile breakpoints.
- Mobile navigation menu.
- Filter bottom sheet.
- Responsive cart drawer.
- Touch-friendly interactions.
- Reduced-motion support.
- Keyboard navigation and focus management.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | React framework |
| React 19 | UI development |
| TypeScript | Type safety |
| Tailwind CSS | Styling and responsive layouts |
| Three.js | 3D rendering |
| React Three Fiber | React-based 3D rendering |
| Drei | 3D utilities |
| Framer Motion | Animations |
| Zustand | State management |
| Zod | Schema validation |

---

## Getting Started

### Prerequisites

- Node.js
- npm
- Git
- Modern browser with WebGL support

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/FORMA.git
cd FORMA
```

Replace `YOUR_USERNAME` with your GitHub username.

### 2. Install dependencies

```bash
npm install
```

### 3. Start development server

```bash
npm run dev
```

### 4. Open in browser

```text
http://localhost:3000
```

### 5. Create production build

```bash
npm run build
```

### 6. Run production server locally

```bash
npm run start
```

---

## Project Structure

```text
FORMA/
├── public/
│   ├── images/
│   │   └── products/
│   └── models/
│       ├── boombox.glb
│       └── shoe.glb
│
├── docs/
│   └── screenshots/
│       ├── home.png
│       ├── shop.png
│       ├── product-3d.png
│       ├── product-variants.png
│       ├── cart.png
│       ├── checkout1.png
│       └── checkout2.png
│
├── src/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── store/
│   └── ...
│
├── scripts/
├── ATTRIBUTIONS.md
├── README.md
├── package.json
├── package-lock.json
└── tsconfig.json
```

*High-level structure; additional project files and folders may exist.*

---

## 3D Model Credits and Licenses

FORMA uses externally sourced 3D assets:

| Model | Creator / Source | License |
|---|---|---|
| BoomBox | Microsoft — Khronos glTF Sample Assets | CC0 1.0 |
| Materials Variants Shoe | Shopify — Khronos glTF Sample Assets | CC BY 4.0 |

The shoe model requires attribution under its Creative Commons license.

Model credits are displayed in the application. Please retain `ATTRIBUTIONS.md` when redistributing the project.

---

## Testing and Quality Checks

The supplied final test report records **420 passing checks across 7 test suites**, executed against a fresh production build using headless Chromium.

| Test Suite | Passed | Total |
|---|---:|---:|
| Home and Shop | 44 | 44 |
| 3D Viewer | 40 | 40 |
| Commerce | 59 | 59 |
| WebGL and Loading Fallbacks | 18 | 18 |
| Shoe Colour Variants | 17 | 17 |
| Navigation and Accessibility | 78 | 78 |
| Responsive and Mobile | 164 | 164 |
| **Total** | **420** | **420** |

### Testing Coverage

- Product search, filtering, sorting, and URL synchronization.
- 3D model loading and interaction controls.
- Product colour customization.
- Cart, wishlist, and checkout workflows.
- WebGL and model-loading fallbacks.
- Keyboard navigation and automated accessibility checks.
- Responsive layouts across multiple viewport sizes.
- Mobile navigation, filters, and cart interactions.

The supplied report also records successful TypeScript, lint, and production-build checks, along with an npm audit showing zero vulnerabilities at the time of testing.

### Testing Limitations

- 3D rendering tests used software rendering (SwiftShader).
- Real GPU performance and thermal behaviour remain untested.
- Physical-device touch testing is incomplete.
- Firefox and Safari have not been tested.
- Manual screen-reader testing has not been performed.
- A brief reduced-motion visual offset may occur before React hydration.

---

## Current Limitations

FORMA is a frontend showcase, not a production commerce platform.

- No backend API.
- No database.
- No user authentication.
- No real payment gateway.
- No inventory or order fulfilment integration.
- No server-side persistence of shopping activity.

Shopping cart, wishlist, and demo order behaviour are client-side experiences.

A production version would require secure backend services, persistent storage, authentication, payment integration, and order management.

---

## Future Improvements

- Backend and database integration.
- User authentication.
- Persistent customer accounts and shopping data.
- Real inventory management.
- Secure payment gateway integration.
- Production order management.
- Real-device performance testing.
- Cross-browser compatibility testing.

---

## Project Objective

FORMA was developed to explore the intersection of modern frontend engineering, e-commerce, interactive 3D visualization, and user experience design.

It demonstrates practical implementation of:

- Next.js and React architecture.
- Interactive 3D rendering.
- Client-side state management.
- Complex shopping workflows.
- Responsive UI engineering.
- Accessibility considerations.
- Error handling and graceful fallbacks.

---

## Author

**Sanika Shivgan**

B.Tech — Electronics and Telecommunication Engineering

---

*FORMA is an independent frontend showcase project. Product names and shopping flows are used for demonstration purposes.*