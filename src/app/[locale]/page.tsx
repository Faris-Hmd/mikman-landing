import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import Showcase from "@/components/Showcase";
import HowToStart from "@/components/HowToStart";
import Plans, { LivePlan } from "@/components/Plans";
import Footer from "@/components/Footer";
import ParallaxBackground from "@/components/ParallaxBackground";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.mikman.net";

async function fetchInitialPlans(): Promise<Record<string, LivePlan>> {
  try {
    const res = await fetch(`${API_BASE}/api/users/plans`, {
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return {};
    const data = await res.json();
    if (!data || !Array.isArray(data.plans)) return {};
    const map: Record<string, LivePlan> = {};
    for (const p of data.plans as LivePlan[]) {
      if (p?.id) map[p.id.toLowerCase()] = p;
    }
    return map;
  } catch {
    return {};
  }
}

export default async function HomePage() {
  const initialPlans = await fetchInitialPlans();

  return (
    <main className="relative min-h-screen bg-bg text-text-primary selection:bg-primary selection:text-white overflow-x-hidden">
      <ParallaxBackground />
      <Navbar />
      <Hero />
      <Features />
      <Showcase />
      <HowToStart />
      <Plans initialPlans={initialPlans} />
      <Footer />
    </main>
  );
}
