import { HeroSection } from "@/website/sections/HeroSection";
import { AboutSection } from "@/website/sections/AboutSection";
import { ClientsSection } from "@/website/sections/ClientsSection";
import { ServicesSection } from "@/website/sections/ServicesSection";

export function CorporateHomePage() {
  return (
    <>
      <HeroSection />
      <ServicesSection />
      <AboutSection />
      <ClientsSection />
    </>
  );
}