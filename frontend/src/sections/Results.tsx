import { motion } from "framer-motion";
import { useInView } from "../hooks/useInView";
import { useGraphData } from "../hooks/useGraphData";
import { DemoBadge } from "../components/DemoBadge";

const stats = [
  { v: "31", l: "Fraud Rings", d: "discovered across the network" },
  { v: "417", l: "Suspicious Accounts", d: "flagged for follow-up review" },
  { v: "1,284", l: "High-Risk Transactions", d: "routed to manual verification" },
  { v: "94.7%", l: "Detection Accuracy", d: "demo AUC on synthetic labels" },
];

export function Results() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const { network } = useGraphData();

  return (
    <section ref={ref} className="relative py-32 md:py-40 px-6 md:px-10 max-w-[1280px] mx-auto">
      <div className="text-center">
        <DemoBadge label="Demo Results · Synthetic Data" />
        <h2 className="mt-6 text-[clamp(1.8rem,4vw,3.5rem)] leading-[1.05] font-display font-semibold tracking-tightest2 max-w-[24ch] mx-auto">
          The network reveals what isolated transactions cannot.
        </h2>
      </div>

      <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-px bg-white/6 rounded-2xl overflow-hidden">
        {stats.map((s, i) => (
          <motion.div
            key={s.l}
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: i * 0.12, duration: 0.7 }}
            className="bg-ink-950 p-8 md:p-10 text-center"
          >
            <div className="text-5xl md:text-6xl font-display font-semibold tracking-tightest tnum text-gradient">
              {s.v}
            </div>
            <div className="mt-3 text-sm font-medium text-brand-white/90">{s.l}</div>
            <div className="mt-1.5 text-[12px] text-brand-white/40">{s.d}</div>
          </motion.div>
        ))}
      </div>

      {network && (
        <div className="mt-8 text-center text-[11px] uppercase tracking-[0.22em] text-brand-white/40">
          Network: {network.nodes.length} nodes · {network.edges.length} edges · {network.rings.length} rings analyzed
        </div>
      )}
    </section>
  );
}
