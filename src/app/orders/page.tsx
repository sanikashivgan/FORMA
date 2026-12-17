import type { Metadata } from "next";
import { OrdersView } from "@/components/orders/OrdersView";

export const metadata: Metadata = { title: "Demo order history", description: "Demo orders placed in this browser. Stored locally only." };

export default function OrdersPage() {
  return <OrdersView />;
}
