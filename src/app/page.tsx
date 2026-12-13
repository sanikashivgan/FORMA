import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { ExperiencePromo } from "@/components/home/ExperiencePromo";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Hero } from "@/components/home/Hero";
import { Newsletter } from "@/components/home/Newsletter";
import { NewArrivals } from "@/components/home/NewArrivals";
import { Philosophy } from "@/components/home/Philosophy";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedProducts />
      <CategoryShowcase />
      <NewArrivals />
      <Philosophy />
      <ExperiencePromo />
      <Newsletter />
    </>
  );
}
