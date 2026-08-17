import { Nav } from "./components/Nav";
import { Hero } from "./sections/Hero";
import { Problem } from "./sections/Problem";
import { WhyGNN } from "./sections/WhyGNN";
import { Construction } from "./sections/Construction";
import { Pipeline } from "./sections/Pipeline";
import { Model } from "./sections/Model";
import { FraudRings } from "./sections/FraudRings";
import { Analytics } from "./sections/Analytics";
import { LiveNetwork } from "./sections/LiveNetwork";
import { Methodology } from "./sections/Methodology";
import { Results } from "./sections/Results";
import { CTA } from "./sections/CTA";
import { Footer } from "./sections/Footer";

export default function App() {
  return (
    <div className="relative bg-ink-950 text-brand-white antialiased">
      <Nav />
      <main>
        <Hero />
        <Problem />
        <WhyGNN />
        <Construction />
        <Pipeline />
        <Model />
        <FraudRings />
        <LiveNetwork />
        <Analytics />
        <Methodology />
        <Results />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
