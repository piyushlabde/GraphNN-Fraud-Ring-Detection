import { motion } from "framer-motion";
import { SectionLabel } from "../components/SectionLabel";
import { useInView } from "../hooks/useInView";

const nodeTypes = [
  { id: "account", label: "Customer Account", color: "#3a7bf4", note: "Sends and receives funds" },
  { id: "merchant", label: "Merchant", color: "#5ad3e6", note: "Sells goods / service" },
  { id: "device", label: "Device Fingerprint", color: "#43d9a6", note: "Phone / browser signature" },
  { id: "ip", label: "IP Address", color: "#f5b14a", note: "Network origin" },
  { id: "beneficiary", label: "Beneficiary", color: "#a489ff", note: "External receiver" },
];

export function Construction() {
  const { ref, inView } = useInView();
  return (
    <section id="construction" ref={ref} className="relative py-32 md:py-44 px-6 md:px-10 max-w-[1280px] mx-auto">
      <SectionLabel>Graph Construction</SectionLabel>
      <h2 className="mt-7 text-[clamp(1.7rem,3.8vw,3.3rem)] leading-[1.08] font-display font-semibold tracking-tightest2 max-w-[20ch]">
        Turn financial activity into a graph.
      </h2>
      <p className="mt-6 max-w-[58ch] text-brand-white/55 text-[15.5px] leading-relaxed">
        Every node is an entity involved in movement of money. Every edge is a relationship — a transaction, a shared
        identifier, a common beneficiary. The graph captures what isolated tables cannot.
      </p>

      <div className="mt-16 grid md:grid-cols-[1.2fr_1fr] gap-12 items-start">
        {/* Legend of node types */}
        <div>
          <div className="text-[11px] uppercase tracking-[0.3em] text-brand-white/40 mb-5">Node Vocabulary</div>
          <div className="space-y-3">
            {nodeTypes.map((n, i) => (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, x: -16 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="flex items-center gap-4 p-3.5 rounded-xl border border-white/6 bg-white/[0.015]"
              >
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${n.color}22`, border: `1px solid ${n.color}55` }}>
                  <span className="w-2 h-2 rounded-full" style={{ background: n.color, boxShadow: `0 0 8px ${n.color}` }} />
                </div>
                <div>
                  <div className="text-sm font-medium">{n.label}</div>
                  <div className="text-xs text-brand-white/50">{n.note}</div>
                </div>
                <span className="ml-auto font-mono text-[10px] text-brand-white/40 uppercase tracking-wider">{n.id}</span>
              </motion.div>
            ))}
          </div>

          <div className="mt-7 text-[11px] uppercase tracking-[0.3em] text-brand-white/40 mb-4">Edge Types</div>
          <div className="flex flex-wrap gap-2">
            {["transaction", "transfer", "shared_device", "shared_ip", "common_beneficiary"].map((e, i) => (
              <motion.span
                key={e}
                initial={{ opacity: 0, y: 8 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.5 + i * 0.08 }}
                className="px-3 py-1.5 rounded-full text-[11px] font-mono border border-white/10 bg-white/[0.02] text-brand-white/70"
              >
                {e}
              </motion.span>
            ))}
          </div>
        </div>

        {/* ASCII-style schemas in card */}
        <div className="rounded-2xl p-7 border border-white/8 bg-white/[0.015] font-mono text-[12px] leading-[1.7] text-brand-white/75">
          <div className="text-[10px] uppercase tracking-[0.3em] text-brand-white/40 mb-4">Entity chain</div>
          <pre className="whitespace-pre text-brand-white/85">
{`Customer
   ↓
Bank Account
   ↓
Transaction
   ↓
Merchant
   ↓
Beneficiary`}
          </pre>

          <div className="text-[10px] uppercase tracking-[0.3em] text-brand-white/40 my-4 mt-6">Shared identifiers</div>
          <pre className="whitespace-pre text-brand-white/85">
{`Account A ───── Account B
    │               │
 Device X        Device X
    │               │
 IP Address ───── Account C`}
          </pre>

          <div className="mt-6 text-[10px] uppercase tracking-[0.3em] text-brand-cyan/70">
            Seemingly unrelated entities → connected
          </div>
        </div>
      </div>
    </section>
  );
}
