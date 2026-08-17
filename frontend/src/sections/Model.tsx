import { motion } from "framer-motion";
import { SectionLabel } from "../components/SectionLabel";
import { useInView } from "../hooks/useInView";

const archStack = [
  { label: "Input Graph", note: "Heterogeneous — accounts, merchants, devices, IPs, beneficiaries" },
  { label: "Node Features", note: "amount, frequency, shared_ids, degree, recency" },
  { label: "Graph Convolution / GraphSAGE", note: "sample + aggregate from K-hop neighborhood" },
  { label: "Message Passing", note: "h_v ← AGG({h_u : u ∈ N(v)})" },
  { label: "Node Embeddings", note: "128-dim learned representation" },
  { label: "Fraud Probability", note: "Sigmoid readout head, θ = 0.55" },
];

const spec = [
  { k: "Nodes", v: "24,832" },
  { k: "Edges", v: "108,420" },
  { k: "Features / Node", v: "9 + 64 embeddings" },
  { k: "Embedding Dim", v: "128" },
  { k: "GNN Layers", v: "3 (K = 2 hops)" },
  { k: "Fraud Threshold", v: "θ = 0.55" },
];

export function Model() {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <section id="model" ref={ref} className="relative px-6 md:px-10 py-32 md:py-44 max-w-[1280px] mx-auto">
      <SectionLabel>Model Architecture</SectionLabel>
      <h2 className="mt-7 text-[clamp(1.7rem,3.8vw,3.3rem)] leading-[1.08] font-display font-semibold tracking-tightest2 max-w-[18ch]">
        Inside the Graph Neural Network.
      </h2>

      <div className="mt-14 grid lg:grid-cols-[1.1fr_1fr] gap-10 items-stretch">
        {/* Architecture stack */}
        <div className="rounded-2xl p-8 border border-white/8 bg-white/[0.015]">
          <div className="text-[11px] uppercase tracking-[0.3em] text-brand-white/40 mb-6">Forward Pass</div>
          <div className="space-y-1">
            {archStack.map((a, i) => (
              <motion.div
                key={a.label}
                initial={{ opacity: 0, y: 14 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.1 + i * 0.1, duration: 0.5 }}
                className="relative"
              >
                <div className="rounded-lg px-4 py-3.5 border border-white/8 bg-ink-900/60 hover:border-brand-cyan/30 transition-colors">
                  <div className="text-sm font-medium">{a.label}</div>
                  <div className="text-[11px] text-brand-white/40 font-mono mt-1">{a.note}</div>
                </div>
                {i < archStack.length - 1 && (
                  <div className="h-3 w-px bg-gradient-to-b from-brand-cyan/40 to-transparent ml-5" />
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Spec panel */}
        <div className="rounded-2xl p-8 border border-white/8 bg-white/[0.015] flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div className="text-[11px] uppercase tracking-[0.3em] text-brand-white/40">Model Spec</div>
            <span className="text-[10px] uppercase tracking-[0.18em] text-brand-amber/80 px-2 py-1 rounded-full border border-brand-amber/40">
              Demo Data
            </span>
          </div>
          <div className="grid grid-cols-2 gap-px bg-white/5 rounded-lg overflow-hidden">
            {spec.map((s) => (
              <div key={s.k} className="bg-ink-950 p-5">
                <div className="text-[11px] uppercase tracking-[0.18em] text-brand-white/40">{s.k}</div>
                <div className="mt-2 text-xl font-display font-semibold tnum">{s.v}</div>
              </div>
            ))}
          </div>

          {/* Message passing viz — small 3-node animation */}
          <div className="mt-8 flex-1 rounding-2xl rounded-xl border border-white/8 bg-ink-950/50 p-6 relative overflow-hidden">
            <div className="text-[10px] uppercase tracking-[0.25em] text-brand-white/35 mb-4">Message Passing · Layer ℓ → ℓ+1</div>
            <svg viewBox="0 0 280 180" className="w-full h-full">
              <defs>
                <marker id="arr" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6 z" fill="#5ad3e6" />
                </marker>
              </defs>
              <motion.g
                initial={{ opacity: 0, y: 10 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.5 }}
              >
                <circle cx="60" cy="90" r="14" fill="#3a7bf4" opacity={0.85} />
                <text x="60" y="94" fontSize="9" fill="#050608" textAnchor="middle" fontWeight="700">A</text>

                <circle cx="160" cy="40" r="14" fill="#5ad3e6" opacity={0.85} />
                <text x="160" y="44" fontSize="9" fill="#050608" textAnchor="middle" fontWeight="700">B</text>

                <circle cx="160" cy="140" r="14" fill="#43d9a6" opacity={0.85} />
                <text x="160" y="144" fontSize="9" fill="#050608" textAnchor="middle" fontWeight="700">C</text>

                <circle cx="240" cy="90" r="14" fill="#ff5f6b" opacity={0.85} />
                <text x="240" y="94" fontSize="9" fill="#050608" textAnchor="middle" fontWeight="700">v</text>

                <path d="M70,80 Q120,55 150,46" stroke="#5ad3e6" strokeWidth="1.2" fill="none" markerEnd="url(#arr)" />
                <path d="M70,100 Q120,130 150,138" stroke="#5ad3e6" strokeWidth="1.2" fill="none" markerEnd="url(#arr)" />
                <path d="M172,46 Q210,65 230,82" stroke="#5ad3e6" strokeWidth="1.2" fill="none" markerEnd="url(#arr)" />
                <path d="M172,138 Q210,120 230,98" stroke="#5ad3e6" strokeWidth="1.2" fill="none" markerEnd="url(#arr)" />

                <motion.text x="155" y="100" fontSize="8" fill="#5ad3e6" textAnchor="middle"
                  initial={{ opacity: 0 }} animate={inView ? { opacity: [0, 1, 1, 0] } : {}}
                  transition={{ duration: 2.5, repeat: Infinity, delay: 0.8 }}
                >
                  h_v ← AGG(h_A, h_B, h_C)
                </motion.text>
              </motion.g>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
