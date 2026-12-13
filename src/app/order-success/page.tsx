import type { Metadata } from "next";
import { OrderSuccessView } from "@/components/checkout/OrderSuccessView";

export const metadata: Metadata = { title: "Demo order confirmed" };

export default function OrderSuccessPage() {
  return <OrderSuccessView />;
}
