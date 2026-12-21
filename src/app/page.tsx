import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HeroSection } from '@/components/sections/HeroSection';
import { ProjectOverview } from '@/components/sections/ProjectOverview';
import { BuildingConfiguratorSection } from '@/components/3d/BuildingConfiguratorSection';
import { ParkingSection } from '@/components/sections/ParkingSection';
import { LocationSection } from '@/components/sections/LocationSection';
import { ConstructionSection } from '@/components/sections/ConstructionSection';
import { ContactSection } from '@/components/sections/ContactSection';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F2] text-[#171A19]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <ProjectOverview />
        <BuildingConfiguratorSection />
        <ParkingSection />
        <LocationSection />
        <ConstructionSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
