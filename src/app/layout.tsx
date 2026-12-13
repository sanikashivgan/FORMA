import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { QuickView } from "@/components/product/QuickView";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { StoreHydrator } from "@/components/providers/StoreHydrator";
import { Toast } from "@/components/ui/Toast";
import { WishlistDrawer } from "@/components/wishlist/WishlistDrawer";
import "./globals.css";

const display = localFont({
  src: "../fonts/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-display",
  weight: "300 700",
  display: "swap",
});
const body = localFont({
  src: "../fonts/inter-latin-wght-normal.woff2",
  variable: "--font-body",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "FORMA — Beyond Products. Experience Design.", template: "%s · FORMA" },
  description: "FORMA is a frontend-only demo store with interactive 3D product viewing. No real payments or orders.",
};

export const viewport: Viewport = {
  themeColor: "#080B12",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <MotionProvider>
          <StoreHydrator />
          <a href="#main" className="sr-only z-[200] rounded-full bg-accent px-5 py-3 font-semibold text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
          <Navbar />
          <main id="main" tabIndex={-1} className="outline-none">{children}</main>
          <Footer />
          <CartDrawer />
          <WishlistDrawer />
          <QuickView />
          <Toast />
        </MotionProvider>
      </body>
    </html>
  );
}
