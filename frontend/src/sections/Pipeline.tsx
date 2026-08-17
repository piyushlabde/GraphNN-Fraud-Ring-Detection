import { motion } from "framer-motion";
import { SectionLabel } from "../components/SectionLabel";
import { useInView } from "../hooks/useInView";

const steps = [
  { n: "01", t: "Data Ingestion", d: "Transaction logs, merchant records, device fingerprints, IP metadata." },
  { n: "02", t: "Graph Construction", d: "Build G = (V, E) with accounts, merchants, devices, IPs, beneficiaries." },
  { n: "03", t: "Feature Engineering", d: "Amounts, frequencies, shared identifiers, temporal bursts, degrees." },
  { n: "04", t: "Message Passing", d: "Information propagates across edges to neighboring nodes, layer by layer." },
  { n: "05", t: "Node Embeddings", d: "Each node is summarized as a high-dimensional vector preserving topology." },
  { n: "06", t: "Fraud Classification", d: "A readout head scores each node for fraud probability 0..1." },
  { n: "07", t: "Community Detection", d: "Embeddings cluster into communities; suspicious clusters identified." },
  { n: "08", t: "Fraud Ring Identification", d: "High-risk, dense, structure-rich communities are flagged as fraud rings." },
];

export function Pipeline() {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <section id="detection" ref={ref} className="relative py-32 md:py-44 px-6 md:px-10 max-w-[1280px] mx-auto">
      <SectionLabel>GNN Pipeline</SectionLabel>
      <h2 className="mt-7 text-[clamp(1.7rem,3.8vw,3.3rem)] leading-[1.08] font-display font-semibold tracking-tightest2 max-w-[24ch]">
        From raw transactions to identified fraud rings.
      </h2>

      <div className="mt-14 grid md:grid-cols-2 gap-x-12 gap-y-2">
        {steps.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: i * 0.09, duration: 0.55, ease: [0.22, 0.61, 0.36, 1] }}
            className="relative py-7 border-t border-white/8"
          >
            <div className="flex items-baseline gap-4">
              <span className="font-mono text-[11px] text-brand-cyan/70 tabular-nums tracking-widest">{s.n}</span>
              <h3 className="text-lg font-display font-medium">{s.t}</h3>
            </div>
            <p className="mt-2 pl-12 text-sm text-brand-white/55 leading-relaxed">{s.d}</p>
            {s.n === "04" && (
              <motion.div
                className="mt-4 ml-12 flex items-center gap-2 text-[11px] font-mono text-brand-cyan/80"
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              >
                <span>Node A</span>
                <span className="text-brand-white/40">↘</span>
                <span>Node B</span>
                <span className="text-brand-white/40">↗</span>
                <span>Node C</span>
                <span className="ml-2 text-brand-white/30">information flow</span>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
