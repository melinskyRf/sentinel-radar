import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import SistemasSection from "@/components/SistemasSection";
import StatsSection from "@/components/StatsSection";
import TechnologySection from "@/components/TechnologySection";
import OperationsSection from "@/components/OperationsSection";
import DemoSection from "@/components/DemoSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import LoadingWrapper from "@/components/LoadingScreen";
import SectionTransition from "@/components/SectionTransition";

const Index = () => (
  <LoadingWrapper>
    <Navbar />
    <HeroSection />
    <SectionTransition>
      <SistemasSection />
    </SectionTransition>
    <SectionTransition>
      <StatsSection />
    </SectionTransition>
    <SectionTransition direction="left">
      <TechnologySection />
    </SectionTransition>
    <SectionTransition direction="right">
      <OperationsSection />
    </SectionTransition>
    <SectionTransition>
      <DemoSection />
    </SectionTransition>
    <SectionTransition>
      <ContactSection />
    </SectionTransition>
    <SectionTransition>
      <Footer />
    </SectionTransition>
  </LoadingWrapper>
);

export default Index;
