import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, ShieldAlert, X } from "lucide-react";
import { useEffect, useState } from "react";
import { NetworkCanvas } from "../three/NetworkCanvas";
import { SectionLabel } from "../components/SectionLabel";
import { useInView } from "../hooks/useInView";
import { useGraphData } from "../hooks/useGraphData";
import { FraudRing } from "../data/types";
import { RISK_COLOR, fmtUSD } from "../utils/colors";
import { RiskMeter } from "../components/RiskMeter";
import { DemoBadge } from "../components/DemoBadge";

export function FraudRings() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const { network, loading } = useGraphData();
  const [selected, setSelected] = useState<FraudRing | null>(null);

  // Default-select the highest-risk ring.
  useEffect(() => {
    if (!network || selected) return;
    const top = [...network.rings].sort((a, b) => b.risk - a.risk)[0];
    if (top) setSelected(top);
  }, [network, selected]);

  return (
    <section id="rings" ref={ref} className="relative px-6 md:px-10 py-32 md:py-44 max-w-[1320px] mx-auto">
      <SectionLabel>Fraud Ring Detection</SectionLabel>
      <h2 className="mt-7 text-[clamp(1.7rem,3.8vw,3.3rem)] leading-[1.08] font-display font-semibold tracking-tightest2 max-w-[22ch]">
        From suspicious transactions to coordinated fraud rings.
      </h2>

      {loading || !network ? (
        <div className="mt-16 h-[460px] rounded-2xl border border-white/8 bg-white/[0.015] flex items-center justify-center text-brand-white/40 text-sm">
          Loading network…
        </div>
      ) : (
        <div className="mt-16 grid lg:grid-cols-[1.3fr_1fr] gap-8 items-stretch">
          {/* 3D canvas highlighted selection */}
          <div className="relative h-[520px] rounded-2xl border border-white/8 overflow-hidden bg-ink-950">
            <NetworkCanvas
              nodes={network.nodes}
              edges={network.edges}
              highlightedRing={selected?.community}
              enableControls
              interactive
            />
            <div className="absolute top-4 left-4 z-10">
              <DemoBadge label="Synthetic Network" />
            </div>
            <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between text-[11px] text-brand-white/40 font-mono pointer-events-none">
              <span>Drag to rotate · Scroll to zoom · Click a node</span>
              {selected && <span className="text-brand-red">Highlighting: {selected.community}</span>}
            </div>
          </div>

          {/* Side panel: ring list + selected detail */}
          <div className="flex flex-col gap-4">
            <div className="text-[11px] uppercase tracking-[0.3em] text-brand-white/40">Detected Rings</div>
            <div className="space-y-2">
              {network.rings.map((r) => {
                const active = selected?.id === r.id;
                return (
                  <motion.button
                    key={r.id}
                    onClick={() => setSelected(r)}
                    whileHover={{ x: 4 }}
                    className={`w-full text-left rounded-xl px-4 py-3 border transition-colors ${
                      active
                        ? "border-brand-red/40 bg-brand-red/[0.05]"
                        : "border-white/8 bg-white/[0.015] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full" style={{ background: RISK_COLOR[r.band], boxShadow: `0 0 8px ${RISK_COLOR[r.band]}` }} />
                        <div>
                          <div className="text-sm font-medium flex items-center gap-1.5">
                            {r.label}
                            {r.risk >= 0.85 && <ShieldAlert size={13} className="text-brand-red" />}
                          </div>
                          <div className="text-[11px] text-brand-white/40 font-mono">
                            {r.accounts} accounts · {r.transactions} txns · ⌀ {r.sharedDevices} dev
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-right">
                        <span className="font-mono text-base font-semibold tnum" style={{ color: RISK_COLOR[r.band] }}>
                          {Math.round(r.risk * 100)}%
                        </span>
                        <ArrowUpRight size={14} className="text-brand-white/30" />
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <AnimatePresence>{selected && <RingDetailPanel ring={selected} />}</AnimatePresence>
          </div>
        </div>
      )}
    </section>
  );
}

function RingDetailPanel({ ring }: { ring: FraudRing }) {
  return (
    <motion.div
      key={ring.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="mt-2 rounded-2xl border border-white/8 bg-white/[0.025] p-6"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-brand-white/40">{ring.community}</div>
          <h3 className="mt-1 text-xl font-display font-semibold">{ring.label}</h3>
        </div>
        <span className="font-mono text-[11px] px-2 py-1 rounded-full border border-brand-red/30 text-brand-red">
          {ring.band === "fraud" ? "FRAUD RING" : ring.band === "high" ? "HIGH RISK" : "SUSPICIOUS"}
        </span>
      </div>

      <div className="mt-5">
        <RiskMeter risk={ring.risk} band={ring.band} />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Stat label="Accounts" value={ring.accounts} />
        <Stat label="Transactions" value={ring.transactions} />
        <Stat label="Shared Devices" value={ring.sharedDevices} />
        <Stat label="Shared IPs" value={ring.sharedIps} />
        <Stat label="Common Beneficiaries" value={ring.commonBeneficiaries} />
        <Stat label="Total Volume" value={fmtUSD(ring.totalAmount)} />
      </div>

      <div className="mt-6">
        <div className="text-[11px] uppercase tracking-[0.22em] text-brand-white/40 mb-3">Detection Signals</div>
        <div className="flex flex-wrap gap-1.5">
          {ring.signals.map((s) => (
            <span key={s} className="px-2.5 py-1 rounded-full text-[11px] bg-white/[0.04] border border-white/8 text-brand-white/80">
              {s}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <div className="text-[11px] uppercase tracking-[0.22em] text-brand-white/40 mb-3 flex items-center gap-2">
          <ShieldAlert size={12} className="text-brand-amber" /> Why was this flagged?
        </div>
        <p className="text-sm leading-relaxed text-brand-white/70">
          {ring.explanation}
        </p>
      </div>
    </motion.div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-white/6 bg-ink-950/60 p-3.5">
      <div className="text-[10px] uppercase tracking-[0.18em] text-brand-white/35">{label}</div>
      <div className="mt-1 text-lg font-display font-semibold tnum">{value}</div>
    </div>
  );
}
