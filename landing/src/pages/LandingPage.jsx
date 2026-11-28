import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeroSection from '../components/sections/HeroSection';
import AboutSection from '../components/sections/AboutSection';
import CommunitySection from '../components/sections/CommunitySection';
import useActiveSection from '../hooks/useActiveSection';
import useCoversTop from '../hooks/useCoversTop';
import { SECTION_IDS, SHOWCASE_ID } from '../config/sections';

export default function LandingPage() {
  const activeSection = useActiveSection(SECTION_IDS);
  const showcaseOnTop = useCoversTop(SHOWCASE_ID);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-brand-cream to-brand-blush/20">
      <Navbar activeSection={activeSection} hidden={showcaseOnTop} />
      <main>
        <div id="home">
          <HeroSection />
        </div>
        <div id="about">
          <AboutSection />
        </div>
        <div id="community" className="scroll-mt-20">
          <CommunitySection />
        </div>
      </main>
      <Footer />
    </div>
  );
}
