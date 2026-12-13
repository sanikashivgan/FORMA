import Image from "next/image";
import { productImageSrc } from "@/lib/images";
import type { Product } from "@/types";

interface Props {
  product: Product;
  colorId?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

export function ProductImage({ product, colorId, sizes, priority, className }: Props) {
  return (
    <Image
      src={productImageSrc(product, colorId)}
      alt={product.images[0].alt}
      width={product.images[0].width}
      height={product.images[0].height}
      sizes={sizes}
      priority={priority}
      className={className ?? "h-full w-full object-cover"}
    />
  );
}
