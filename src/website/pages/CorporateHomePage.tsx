import { HeroSection } from "@/website/sections/HeroSection";
import { WhoWeAreSection } from "@/website/sections/WhoWeAreSection";
import { OurServicesSection } from "@/website/sections/OurServicesSection";
import { ClientsSection } from "@/website/sections/ClientsSection";
import { CalendarUpdatesSection } from "@/website/sections/CalendarUpdatesSection";

export function CorporateHomePage() {
  return (
    <div className="parallax-region">
      <HeroSection />
      <WhoWeAreSection />
      <OurServicesSection />
      <ClientsSection />
      <CalendarUpdatesSection />
    </div>
  );
}
