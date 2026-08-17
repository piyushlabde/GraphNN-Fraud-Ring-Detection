import { motion } from "framer-motion";
import { ArrowRight, BookOpen } from "lucide-react";
import { useInView } from "../hooks/useInView";
import { Button } from "../components/Button";

export function CTA() {
  const { ref, inView } = useInView<HTMLDivElement>();

  function go(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    e.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section ref={ref} className="relative py-32 md:py-48 px-6 md:px-10 overflow-hidden">
      {/* subtle radial background */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse at center, rgba(58,123,244,0.10) 0%, rgba(5,6,8,0) 60%)",
      }} />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.9 }}
        className="relative max-w-[1100px] mx-auto text-center"
      >
        <div className="text-[10.5px] uppercase tracking-[0.32em] text-brand-cyan/80 mb-7">
          Graph Intelligence for Financial Defense
        </div>
        <h2 className="text-[clamp(2rem,5vw,4.2rem)] leading-[1.04] font-display font-semibold tracking-tightest2 max-w-[20ch] mx-auto text-gradient">
          See the connections. Detect the pattern. Stop the ring.
        </h2>
        <p className="mt-7 max-w-[58ch] mx-auto text-[15.5px] text-brand-white/55 leading-relaxed">
          Graph intelligence for discovering coordinated financial fraud.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <a href="#network" onClick={(e) => go(e, "#network")}>
            <Button icon={ArrowRight} iconRight>Explore Fraud Network</Button>
          </a>
          <a href="#methodology" onClick={(e) => go(e, "#methodology")}>
            <Button icon={BookOpen} variant="outline">View Methodology</Button>
          </a>
        </div>
      </motion.div>
    </section>
  );
}
