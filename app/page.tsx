import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { MotionProvider } from "@/components/MotionProvider";
import { Navbar } from "@/components/Navbar";
import { PillarsSection } from "@/components/PillarsSection";
import { ProblemSolutionSection } from "@/components/ProblemSolutionSection";
import { RoadmapSection } from "@/components/RoadmapSection";
import { WorkflowSection } from "@/components/WorkflowSection";

export default function HomePage() {
  return (
    <MotionProvider>
      <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
        <Navbar />
        <main id="main-content" className="flex-1">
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
