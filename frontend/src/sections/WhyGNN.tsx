import { motion } from "framer-motion";
import { SectionLabel } from "../components/SectionLabel";
import { useInView } from "../hooks/useInView";

export function WhyGNN() {
  const { ref, inView } = useInView();
  return (
    <section id="why" ref={ref} className="relative py-32 md:py-44 px-6 md:px-10 max-w-[1280px] mx-auto">
      <SectionLabel>Why Graph Neural Networks</SectionLabel>
      <h2 className="mt-7 text-[clamp(1.7rem,3.8vw,3.3rem)] leading-[1.08] font-display font-semibold tracking-tightest2 max-w-[22ch]">
        The transaction is only one piece of the story.
      </h2>

      <div className="mt-14 grid md:grid-cols-2 gap-6">
        <PipelineCard
          title="Traditional Detection"
          subtitle="Sees one transaction at a time"
          steps={["Transaction", "Features", "Classification"]}
          color="#5ad3e6"
          inView={inView}
          note="Missing: device sharing, IP overlap, circular flow, beneficiary reuse."
        />
        <PipelineCard
          title="Graph-Based Detection"
          subtitle="Sees the network around each transaction"
          steps={[
            "Accounts + Transactions",
            "Devices + Merchants",
            "Relationships",
            "Graph",
            "GNN",
            "Network-Level Risk",
          ]}
          color="#ff5f6b"
          inView={inView}
          note="Captured: shared identifiers, circular flow, community structure, embedding-level risk."
          ring
        />
      </div>
    </section>
  );
}

function PipelineCard({
  title, subtitle, steps, color, inView, note, ring,
}: {
  title: string;
  subtitle: string;
  steps: string[];
  color: string;
  inView: boolean;
  note: string;
  ring?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8 }}
      className="relative rounded-2xl p-7 md:p-9 border border-white/8 overflow-hidden bg-white/[0.015]"
    >
      {ring && (
        <div className="absolute -inset-px rounded-2xl pointer-events-none" style={{
          background: "linear-gradient(135deg, rgba(255,95,107,0.15), rgba(58,123,244,0.05) 50%, transparent)",
        }} />
      )}
      <div className="text-[11px] uppercase tracking-[0.3em] text-brand-white/40">{subtitle}</div>
      <h3 className="mt-2 text-xl font-display font-semibold">{title}</h3>

      <div className="mt-7 space-y-1">
        {steps.map((s, i) => (
          <motion.div
            key={s}
            initial={{ opacity: 0, x: -10 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.2 + i * 0.12, duration: 0.4 }}
            className="flex items-center gap-3 text-sm"
          >
            <span className="font-mono text-[11px] text-brand-white/35 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-1 h-9 rounded-md px-4 flex items-center text-brand-white/85 border border-white/8 bg-white/[0.02]">
              {s}
            </span>
            {i < steps.length - 1 && (
              <span className="absolute opacity-50" style={{ color }}>↓</span>
            )}
          </motion.div>
        ))}
      </div>

      <p className="mt-6 text-xs text-brand-white/45 leading-relaxed">{note}</p>
    </motion.div>
  );
}
