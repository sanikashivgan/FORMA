export type CategoryId =
  | "headphones"
  | "smartwatches"
  | "sneakers"
  | "speakers"
  | "desk-accessories";

export interface CategoryInfo {
  id: CategoryId;
  label: string;
  blurb: string;
}

export interface ProductColor {
  id: string;
  name: string;
  hex: string;
  /** Name of a KHR_materials_variants variant in the GLB that matches this colour. */
  modelVariant?: string;
}

export interface ProductImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ProductModel {
  /** Path under /public to a .glb/.gltf file. */
  src: string;
  /** True when the GLB ships material variants that map to `ProductColor.modelVariant`. */
  supportsVariants: boolean;
  /** Short credit line shown in the viewer and the README. */
  credit: string;
  license: string;
  /** Initial camera placement as a direction multiplier (unit-ish vector). */
  cameraDirection: [number, number, number];
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: CategoryId;
  description: string;
  /** Selling price in INR (whole rupees). */
  price: number;
  /** MRP in INR; present when the product is discounted. */
  originalPrice?: number;
  /** Fictional demo rating, 0–5. */
  rating: number;
  /** Fictional demo count. */
  reviewCount: number;
  colors: ProductColor[];
  specs: ProductSpec[];
  images: ProductImage[];
  model?: ProductModel;
  inStock: boolean;
  /** Units available in the demo catalogue. */
  stock: number;
  /** Higher is more popular (demo data). */
  popularity: number;
  /** ISO date. */
  releasedAt: string;
  badge?: string;
}

export interface CartItem {
  productId: string;
  colorId: string;
  quantity: number;
}

export interface ResolvedCartLine {
  item: CartItem;
  product: Product;
  color: ProductColor;
  unitPrice: number;
  unitMrp: number;
  lineTotal: number;
}

export type DeliveryMethodId = "standard" | "express";
export type PaymentMethodId = "demo-card" | "demo-upi" | "demo-cod";

export interface ShippingDetails {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface OrderLine {
  productId: string;
  slug: string;
  name: string;
  colorName: string;
  colorHex: string;
  image: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  createdAt: string;
  lines: OrderLine[];
  shipping: ShippingDetails;
  deliveryMethod: DeliveryMethodId;
  deliveryLabel: string;
  paymentMethod: PaymentMethodId;
  paymentLabel: string;
  couponCode: string | null;
  totals: {
    mrpTotal: number;
    productDiscount: number;
    subtotal: number;
    couponDiscount: number;
    deliveryFee: number;
    total: number;
  };
  /** Always true: this app never processes real payments. */
  isDemo: true;
}
