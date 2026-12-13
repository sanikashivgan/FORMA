import type { CategoryInfo, Product } from "@/types";

export const CATEGORIES: CategoryInfo[] = [
  { id: "headphones", label: "Headphones", blurb: "Tuned in-house, built to disappear on your head." },
  { id: "smartwatches", label: "Smart Watches", blurb: "Quiet data on your wrist, all week long." },
  { id: "sneakers", label: "Sneakers", blurb: "Engineered midsoles. Considered silhouettes." },
  { id: "speakers", label: "Speakers", blurb: "Room-filling sound from objects worth looking at." },
  { id: "desk-accessories", label: "Desk Accessories", blurb: "The calm, precise layer under your work." },
];

const img = (slug: string, alt: string) => [{ src: `/images/products/${slug}.svg`, alt, width: 800, height: 800 }];

/**
 * All products, ratings and review counts below are fictional demo data.
 * FORMA is a frontend demonstration and is not affiliated with any real brand.
 */
export const PRODUCTS: Product[] = [
  {
    id: "p-001",
    slug: "stride-variant-s1",
    name: "Stride Variant S1",
    tagline: "A sneaker you can recolour before you own it.",
    category: "sneakers",
    description:
      "Stride Variant S1 is a low-profile everyday sneaker with a cushioned midsole and a single-piece knit upper. Switch between three colourways in the live 3D configurator and inspect the shoe from every angle before adding it to your cart.",
    price: 12999,
    originalPrice: 15999,
    rating: 4.7,
    reviewCount: 214,
    colors: [
      { id: "beach", name: "Beach", hex: "#BE9C9D", modelVariant: "beach" },
      { id: "midnight", name: "Midnight", hex: "#136EA3", modelVariant: "midnight" },
      { id: "street", name: "Street", hex: "#27292B", modelVariant: "street" },
    ],
    specs: [
      { label: "Upper", value: "Recycled knit" },
      { label: "Midsole", value: "Dual-density foam" },
      { label: "Outsole", value: "Natural rubber" },
      { label: "Weight", value: "285 g (UK 8)" },
      { label: "Sizes", value: "UK 6 – 12" },
      { label: "Fit", value: "True to size" },
    ],
    images: img("stride-variant-s1", "Stride Variant S1 sneaker, illustrated product render"),
    model: {
      src: "/models/shoe.glb",
      supportsVariants: true,
      credit: "“Materials Variants Shoe” © 2021 Shopify, via Khronos glTF Sample Assets",
      license: "CC BY 4.0",
      cameraDirection: [0.9, 0.45, 1.1],
    },
    inStock: true,
    stock: 24,
    popularity: 96,
    releasedAt: "2026-11-12",
    badge: "3D configurator",
  },
  {
    id: "p-002",
    slug: "pulse-radio-r1",
    name: "Pulse Radio R1",
    tagline: "Portable sound with a front panel that glows.",
    category: "speakers",
    description:
      "Pulse Radio R1 is a portable radio-style speaker with a twin-driver front, a rugged carry handle and a glowing control panel. Rotate and zoom the real 3D model to see the detail work up close.",
    price: 16999,
    originalPrice: 19999,
    rating: 4.6,
    reviewCount: 168,
    colors: [{ id: "graphite", name: "Graphite", hex: "#3A3F47" }],
    specs: [
      { label: "Drivers", value: "2 × 50 mm full-range" },
      { label: "Battery", value: "Up to 18 hours" },
      { label: "Connectivity", value: "Bluetooth 5.3, AUX" },
      { label: "Water rating", value: "IPX4" },
      { label: "Weight", value: "1.9 kg" },
      { label: "Charging", value: "USB-C" },
    ],
    images: img("pulse-radio-r1", "Pulse Radio R1 portable speaker, illustrated product render"),
    model: {
      src: "/models/boombox.glb",
      supportsVariants: false,
      credit: "“BoomBox” © 2017 Microsoft (public domain), via Khronos glTF Sample Assets",
      license: "CC0 1.0",
      cameraDirection: [0.35, 0.25, 1.4],
    },
    inStock: true,
    stock: 12,
    popularity: 92,
    releasedAt: "2026-10-03",
    badge: "Live 3D",
  },
  {
    id: "p-003",
    slug: "aero-one-wireless",
    name: "Aero One Wireless",
    tagline: "Adaptive noise control in a featherweight shell.",
    category: "headphones",
    description:
      "Aero One pairs 40 mm drivers with adaptive noise control and a 38-hour battery. Memory-foam cushions and a floating headband keep long sessions comfortable.",
    price: 24999,
    originalPrice: 29999,
    rating: 4.8,
    reviewCount: 342,
    colors: [
      { id: "obsidian", name: "Obsidian", hex: "#161B24" },
      { id: "glacier", name: "Glacier", hex: "#C9D6E8" },
      { id: "cobalt", name: "Cobalt", hex: "#397BFF" },
    ],
    specs: [
      { label: "Drivers", value: "40 mm dynamic" },
      { label: "Noise control", value: "Adaptive hybrid ANC" },
      { label: "Battery", value: "38 hours (ANC on)" },
      { label: "Codec", value: "SBC, AAC, LDAC" },
      { label: "Weight", value: "248 g" },
      { label: "Charging", value: "USB-C, 5 min = 4 hours" },
    ],
    images: img("aero-one-wireless", "Aero One Wireless over-ear headphones, illustrated product render"),
    inStock: true,
    stock: 40,
    popularity: 98,
    releasedAt: "2026-08-21",
    badge: "Bestseller",
  },
  {
    id: "p-004",
    slug: "nimbus-anc",
    name: "Nimbus ANC",
    tagline: "Everyday noise cancelling, priced sensibly.",
    category: "headphones",
    description:
      "Nimbus ANC delivers balanced sound and reliable noise cancelling in a foldable frame that slips into any bag.",
    price: 18499,
    rating: 4.5,
    reviewCount: 187,
    colors: [
      { id: "slate", name: "Slate", hex: "#4B5563" },
      { id: "sand", name: "Sand", hex: "#CDBA9A" },
    ],
    specs: [
      { label: "Drivers", value: "35 mm dynamic" },
      { label: "Noise control", value: "Feed-forward ANC" },
      { label: "Battery", value: "30 hours" },
      { label: "Codec", value: "SBC, AAC" },
      { label: "Weight", value: "232 g" },
    ],
    images: img("nimbus-anc", "Nimbus ANC foldable headphones, illustrated product render"),
    inStock: true,
    stock: 31,
    popularity: 80,
    releasedAt: "2026-05-14",
  },
  {
    id: "p-005",
    slug: "halo-studio",
    name: "Halo Studio",
    tagline: "Open-back reference monitoring for focused listening.",
    category: "headphones",
    description:
      "Halo Studio is an open-back design with planar-style drivers tuned for neutral, wide soundstage listening at home or in the studio.",
    price: 32999,
    originalPrice: 36999,
    rating: 4.9,
    reviewCount: 96,
    colors: [{ id: "titanium", name: "Titanium", hex: "#9AA3AF" }],
    specs: [
      { label: "Drivers", value: "70 mm planar-style" },
      { label: "Design", value: "Open-back, wired" },
      { label: "Impedance", value: "32 Ω" },
      { label: "Cable", value: "1.8 m detachable" },
      { label: "Weight", value: "365 g" },
    ],
    images: img("halo-studio", "Halo Studio open-back headphones, illustrated product render"),
    inStock: false,
    stock: 0,
    popularity: 70,
    releasedAt: "2026-02-09",
    badge: "Sold out",
  },
  {
    id: "p-006",
    slug: "orbit-s2",
    name: "Orbit S2",
    tagline: "Always-on display, seven-day battery.",
    category: "smartwatches",
    description:
      "Orbit S2 combines a sapphire-glass AMOLED display, multi-band GPS and a week-long battery in a 10.4 mm titanium case.",
    price: 21999,
    originalPrice: 24999,
    rating: 4.6,
    reviewCount: 275,
    colors: [
      { id: "midnight", name: "Midnight", hex: "#1B2230" },
      { id: "silver", name: "Silver", hex: "#C3CAD4" },
      { id: "ice", name: "Ice Blue", hex: "#36D9E8" },
    ],
    specs: [
      { label: "Display", value: "1.43\" AMOLED, 2000 nits" },
      { label: "Case", value: "Titanium, 10.4 mm" },
      { label: "Battery", value: "Up to 7 days" },
      { label: "GPS", value: "Multi-band L1 + L5" },
      { label: "Water rating", value: "5 ATM" },
    ],
    images: img("orbit-s2", "Orbit S2 smart watch, illustrated product render"),
    inStock: true,
    stock: 18,
    popularity: 90,
    releasedAt: "2026-09-18",
    badge: "New",
  },
  {
    id: "p-007",
    slug: "vector-band",
    name: "Vector Band",
    tagline: "A slim tracker for sleep, steps and focus.",
    category: "smartwatches",
    description:
      "Vector Band is a lightweight activity tracker with a bright AMOLED display, continuous heart-rate sensing and a 14-day battery.",
    price: 9999,
    rating: 4.3,
    reviewCount: 129,
    colors: [
      { id: "carbon", name: "Carbon", hex: "#232A36" },
      { id: "volt", name: "Volt", hex: "#A5F07A" },
    ],
    specs: [
      { label: "Display", value: "1.1\" AMOLED" },
      { label: "Battery", value: "Up to 14 days" },
      { label: "Sensors", value: "HR, SpO₂, accelerometer" },
      { label: "Water rating", value: "5 ATM" },
      { label: "Weight", value: "19 g" },
    ],
    images: img("vector-band", "Vector Band fitness tracker, illustrated product render"),
    inStock: true,
    stock: 55,
    popularity: 74,
    releasedAt: "2026-04-02",
  },
  {
    id: "p-008",
    slug: "apex-runner",
    name: "Apex Runner",
    tagline: "A responsive trainer for daily miles.",
    category: "sneakers",
    description:
      "Apex Runner features a rocker-shaped, nitrogen-infused midsole and a breathable engineered mesh upper for fast, comfortable daily runs.",
    price: 10499,
    originalPrice: 12499,
    rating: 4.4,
    reviewCount: 201,
    colors: [
      { id: "volt", name: "Volt", hex: "#C6F23A" },
      { id: "onyx", name: "Onyx", hex: "#12161D" },
      { id: "arctic", name: "Arctic", hex: "#E8EEF7" },
    ],
    specs: [
      { label: "Upper", value: "Engineered mesh" },
      { label: "Drop", value: "8 mm" },
      { label: "Weight", value: "255 g (UK 8)" },
      { label: "Use", value: "Road running" },
    ],
    images: img("apex-runner", "Apex Runner running sneaker, illustrated product render"),
    inStock: true,
    stock: 36,
    popularity: 85,
    releasedAt: "2026-07-07",
  },
  {
    id: "p-009",
    slug: "monolith-mini",
    name: "Monolith Mini",
    tagline: "Small footprint. Surprisingly large sound.",
    category: "speakers",
    description:
      "Monolith Mini is a compact desktop speaker with a passive radiator for deeper bass and a fabric-wrapped enclosure that suits any shelf.",
    price: 7999,
    rating: 4.4,
    reviewCount: 143,
    colors: [
      { id: "ash", name: "Ash", hex: "#7C8696" },
      { id: "ink", name: "Ink", hex: "#1A1F29" },
    ],
    specs: [
      { label: "Drivers", value: "1 × 55 mm + passive radiator" },
      { label: "Battery", value: "12 hours" },
      { label: "Connectivity", value: "Bluetooth 5.3" },
      { label: "Weight", value: "640 g" },
    ],
    images: img("monolith-mini", "Monolith Mini desktop speaker, illustrated product render"),
    inStock: true,
    stock: 60,
    popularity: 78,
    releasedAt: "2026-06-11",
  },
  {
    id: "p-010",
    slug: "grid-deskmat",
    name: "Grid Deskmat",
    tagline: "A wide, low-friction surface for keyboard and mouse.",
    category: "desk-accessories",
    description:
      "Grid Deskmat is an 900 × 400 mm stitched-edge mat with a micro-textured top and a natural rubber base that stays put.",
    price: 2499,
    rating: 4.5,
    reviewCount: 312,
    colors: [
      { id: "charcoal", name: "Charcoal", hex: "#20262F" },
      { id: "steel", name: "Steel Blue", hex: "#3E5C8A" },
    ],
    specs: [
      { label: "Size", value: "900 × 400 mm" },
      { label: "Thickness", value: "3 mm" },
      { label: "Top", value: "Micro-woven fabric" },
      { label: "Base", value: "Natural rubber" },
    ],
    images: img("grid-deskmat", "Grid Deskmat desk mat, illustrated product render"),
    inStock: true,
    stock: 120,
    popularity: 82,
    releasedAt: "2026-03-20",
  },
  {
    id: "p-011",
    slug: "lumen-desk-lamp",
    name: "Lumen Desk Lamp",
    tagline: "Tunable light on a balanced aluminium arm.",
    category: "desk-accessories",
    description:
      "Lumen is an LED desk lamp with 2700–6500 K tunable white light, touch dimming and a counter-balanced arm that holds any position.",
    price: 5999,
    originalPrice: 6999,
    rating: 4.6,
    reviewCount: 158,
    colors: [
      { id: "silver", name: "Silver", hex: "#C9D0DA" },
      { id: "black", name: "Black", hex: "#14181F" },
    ],
    specs: [
      { label: "Light", value: "2700–6500 K tunable" },
      { label: "Output", value: "Up to 900 lm" },
      { label: "Control", value: "Touch dimming" },
      { label: "Arm", value: "Aluminium, counter-balanced" },
    ],
    images: img("lumen-desk-lamp", "Lumen Desk Lamp, illustrated product render"),
    inStock: true,
    stock: 45,
    popularity: 76,
    releasedAt: "2026-11-25",
    badge: "New",
  },
  {
    id: "p-012",
    slug: "dock-one",
    name: "Dock One",
    tagline: "One cable. Every port your desk needs.",
    category: "desk-accessories",
    description:
      "Dock One is a 9-in-1 USB-C dock in a machined aluminium shell with HDMI 4K60, Gigabit Ethernet, SD reader and 100 W pass-through charging.",
    price: 8499,
    rating: 4.4,
    reviewCount: 99,
    colors: [
      { id: "space", name: "Space Grey", hex: "#59616E" },
      { id: "silver", name: "Silver", hex: "#C9D0DA" },
    ],
    specs: [
      { label: "Ports", value: "HDMI, 3 × USB-A, USB-C, SD, Ethernet" },
      { label: "Video", value: "4K at 60 Hz" },
      { label: "Charging", value: "100 W pass-through" },
      { label: "Body", value: "CNC aluminium" },
    ],
    images: img("dock-one", "Dock One USB-C dock, illustrated product render"),
    inStock: true,
    stock: 70,
    popularity: 68,
    releasedAt: "2026-01-15",
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getCategory(id: string): CategoryInfo | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id);
  const others = PRODUCTS.filter((p) => p.category !== product.category && p.id !== product.id).sort(
    (a, b) => b.popularity - a.popularity,
  );
  return [...sameCategory, ...others].slice(0, limit);
}
