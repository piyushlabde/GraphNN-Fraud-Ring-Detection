import { motion } from "framer-motion";
import { SectionLabel } from "../components/SectionLabel";
import { useInView } from "../hooks/useInView";

const transactions = [
  { id: "T-A", from: "ACC-10428", to: "MCH-77432", amount: "$482" },
  { id: "T-B", from: "ACC-10429", to: "MCH-77432", amount: "$511" },
  { id: "T-C", from: "ACC-10430", to: "ACC-10428", amount: "$3,022" },
  { id: "T-D", from: "ACC-10431", to: "BEN-19233", amount: "$2,400" },
];

export function Problem() {
  const { ref, inView } = useInView();
  return (
    <section id="overview" ref={ref} className="relative py-32 md:py-44 px-6 md:px-10 max-w-[1280px] mx-auto">
      <SectionLabel>The Problem</SectionLabel>
      <h2 className="mt-7 text-[clamp(1.7rem,3.8vw,3.3rem)] leading-[1.08] font-display font-semibold tracking-tightest2 max-w-[18ch]">
        Fraud rarely happens alone.
      </h2>
      <p className="mt-7 max-w-[60ch] text-brand-white/55 text-[15.5px] leading-relaxed">
        Traditional transaction-level fraud detection treats each transfer as an isolated event. Modern organized fraud
        is the opposite — it spans coordinated relationships between accounts, devices, merchants, IP addresses, and
        beneficiaries. The signal isn't in any single transaction. It's in the network.
      </p>

      {/* Transaction → Graph animation */}
      <div className="mt-16 grid md:grid-cols-2 gap-10 md:gap-16 items-center">
        <div>
          <div className="text-[11px] uppercase tracking-[0.3em] text-brand-white/40 mb-5">
            Isolated detection sees:
          </div>
          <div className="space-y-3">
            {transactions.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: -20 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.1 + i * 0.15, duration: 0.6 }}
                className="flex items-center gap-3 text-sm font-mono text-brand-white/75"
              >
                <span className="opacity-50">{t.id}</span>
                <span
                  className="flex-1 h-10 rounded-md flex items-center justify-between px-4 border border-white/8 bg-white/[0.02]"
                >
                  <span>{t.from}</span>
                  <span className="text-brand-cyan/80">→</span>
                  <span>{t.to}</span>
                  <span className="text-brand-white/40">{t.amount}</span>
                </span>
              </motion.div>
            ))}
          </div>
          <p className="mt-6 text-xs uppercase tracking-[0.2em] text-brand-white/30">
            Four transactions. Four separate flags. No connection drawn.
          </p>
        </div>

        <div>
          <div className="text-[11px] uppercase tracking-[0.3em] text-brand-cyan/80 mb-5">
            Graph intelligence sees:
          </div>
          <div className="relative h-72 rounded-2xl border border-white/8 bg-white/[0.015] p-6 overflow-hidden">
            <div className="absolute inset-0 bg-grid opacity-20" />
            <svg viewBox="0 0 320 240" className="relative w-full h-full">
              <motion.g
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : {}}
                transition={{ duration: 1, delay: 0.6 }}
              >
                {[
                  [60, 50, 200, 110], [200, 110, 270, 60], [200, 110, 260, 180], [200, 110, 60, 50],
                  [60, 50, 130, 200], [130, 200, 260, 180], [60, 50, 200, 110],
                ].map((l, i) => (
                  <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="#ff5f6b" strokeWidth="1.4" opacity={0.6} />
                ))}
                {([
                  [60, 50, "ACC-10428"],
                  [200, 110, "MCH-77432"],
                  [270, 60, "ACC-10429"],
                  [260, 180, "ACC-10431"],
                  [130, 200, "ACC-10430"],
                ] as Array<[number, number, string]>).map((n, i) => (
                  <g key={i}>
                    <motion.circle cx={n[0]} cy={n[1]} r="11" fill="#ff5f6b"
                      initial={{ scale: 0 }} animate={inView ? { scale: 1 } : {}}
                      transition={{ delay: 0.7 + i * 0.12, duration: 0.4 }}
                    />
                    <motion.text x={n[0]} y={n[1] + 3} textAnchor="middle" fontSize="6" fill="#050608"
                      initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}
                      transition={{ delay: 0.8 + i * 0.12 }}
                    >●</motion.text>
                  </g>
                ))}
                <motion.circle cx={90} cy={120} r="80" fill="none" stroke="#ff5f6b" strokeDasharray="3 5" strokeWidth="0.8" opacity={0.4}
                  initial={{ scale: 0, opacity: 0 }} animate={inView ? { scale: 1, opacity: 0.4 } : {}}
                  transition={{ delay: 1.8, duration: 1.2 }}
                />
              </motion.g>
            </svg>
            <motion.div
              className="absolute bottom-5 left-5 right-5 text-xs text-brand-white/65 leading-relaxed"
              initial={{ opacity: 0, y: 8 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 1.9 }}
            >
              <span className="text-brand-red font-medium">5 accounts</span> share{" "}
              <span className="text-brand-red font-medium">1 merchant</span>, form a circular transfer chain, and bridge to a common beneficiary —{" "}
              <span className="text-brand-red font-medium">a single coordinated fraud ring.</span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
