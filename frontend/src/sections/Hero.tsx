import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ScrollText } from "lucide-react";
import { useRef } from "react";
import { NetworkCanvas } from "../three/NetworkCanvas";
import { useGraphData } from "../hooks/useGraphData";
import { Button } from "../components/Button";
import { DemoBadge } from "../components/DemoBadge";

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { network } = useGraphData();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // As the user scrolls through the hero, normal nodes dim and the camera eases in.
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const labelY = useTransform(scrollYProgress, [0, 0.5], [0, -40]);

  return (
    <section id="top" ref={ref} className="relative h-[100svh] overflow-hidden">
      {/* 3D canvas */}
      <div className="absolute inset-0">
        {network && (
          <NetworkCanvas
            nodes={network.nodes}
            edges={network.edges}
            cinematic
            interactive={false}
            enableControls={false}
          />
        )}
      </div>

      {/* Atmospheric overlays */}
      <div className="absolute inset-0 pointer-events-none bg-grid opacity-30" />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(circle at 50% 35%, rgba(5,6,8,0) 0%, rgba(5,6,8,0.45) 60%, rgba(5,6,8,0.92) 100%)",
      }} />

      {/* Hero copy */}
      <motion.div
        style={{ y: heroY, opacity: heroOpacity }}
        className="absolute inset-0 z-10 flex flex-col justify-center items-center text-center px-6"
      >
        <motion.div style={{ y: labelY }} className="mb-5">
          <span className="inline-flex items-center gap-3 text-[10.5px] uppercase tracking-[0.32em] text-brand-cyan/80">
            <span className="h-px w-6 bg-brand-cyan/50" />
            Financial AI · Graph Intelligence · Fraud Analytics
            <span className="h-px w-6 bg-brand-cyan/50" />
          </span>
        </motion.div>

        <h1 className="max-w-[18ch] text-[clamp(2.2rem,6vw,5rem)] leading-[1.02] font-display font-semibold tracking-tightest2 text-gradient">
          Graph Neural Network Based Fraud Ring Detection
        </h1>

        <p className="mt-7 max-w-[52ch] text-[15px] md:text-[17px] leading-relaxed text-brand-white/55">
          Uncovering hidden relationships, coordinated behavior, and suspicious financial networks with graph-based intelligence.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <a href="#network" onClick={(e) => { e.preventDefault(); document.querySelector("#network")?.scrollIntoView({ behavior: "smooth" }); }}>
            <Button icon={ArrowRight} iconRight variant="primary">Explore the Network</Button>
          </a>
          <a href="#methodology" onClick={(e) => { e.preventDefault(); document.querySelector("#methodology")?.scrollIntoView({ behavior: "smooth" }); }}>
            <Button icon={ScrollText} variant="ghost">View Methodology</Button>
          </a>
        </div>

        <div className="absolute bottom-7 left-0 right-0 flex justify-center">
          <DemoBadge label="Synthetic Data · Demonstration Mode" />
        </div>
      </motion.div>

      {/* Scroll-cue at the very bottom-right */}
      <motion.div
        className="absolute bottom-7 right-7 text-brand-white/35 text-[10px] uppercase tracking-[0.3em] flex items-center gap-2"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        Scroll
        <span className="w-px h-6 bg-gradient-to-b from-transparent via-brand-white/40 to-transparent" />
      </motion.div>
    </section>
  );
}
