import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { MotionProvider } from "@/components/MotionProvider";
import { Navbar } from "@/components/Navbar";
import { PillarsSection } from "@/components/PillarsSection";
import { ProblemSolutionSection } from "@/components/ProblemSolutionSection";
import { RoadmapSection } from "@/components/RoadmapSection";
import { WaterSurfaceBackground } from "@/components/WaterSurfaceBackground";
import { WorkflowSection } from "@/components/WorkflowSection";

export default function HomePage() {
  return (
    <MotionProvider>
      <div className="relative flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
        <WaterSurfaceBackground />
        <Navbar />
        <main id="main-content" className="relative z-10 flex-1">
          <HeroSection />
          <ProblemSolutionSection />
          <PillarsSection />
          {/* <WorkflowSection /> */}
          <RoadmapSection />
        </main>
        <Footer />
      </div>
    </MotionProvider>
  );
}
