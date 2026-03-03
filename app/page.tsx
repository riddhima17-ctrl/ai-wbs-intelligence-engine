import HeroSection from "@/components/HeroSection";
import ProjectInputCard from "@/components/ProjectInputCard";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white">
      <HeroSection />
      <ProjectInputCard />
    </main>
  );
}