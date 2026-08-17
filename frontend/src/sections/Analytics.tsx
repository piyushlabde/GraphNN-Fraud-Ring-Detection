import { motion } from "framer-motion";
import { SectionLabel } from "../components/SectionLabel";
import { useInView } from "../hooks/useInView";
import { useGraphData } from "../hooks/useGraphData";
import { DistributionBar } from "../charts/DistributionBar";
import { TimeSeries } from "../charts/TimeSeries";
import { Histogram } from "../charts/Histogram";
import { RiskDonut } from "../charts/RiskDonut";
import { DemoBadge } from "../components/DemoBadge";
import { fmtInt } from "../utils/colors";

const kpis = [
  { label: "Total Transactions", value: "128,450", color: "#5ad3e6" },
  { label: "Accounts Analyzed", value: "24,832", color: "#3a7bf4" },
  { label: "Suspicious Accounts", value: "417", color: "#f5b14a" },
  { label: "Fraud Rings Detected", value: "31", color: "#ff5f6b" },
  { label: "High-Risk Transactions", value: "1,284", color: "#ff5f6b" },
  { label: "Detection Accuracy", value: "94.7%", color: "#43d9a6" },
];

export function Analytics() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const { analytics, network } = useGraphData();

  return (
    <section id="analytics" ref={ref} className="relative px-6 md:px-10 py-32 md:py-44 max-w-[1320px] mx-auto">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <SectionLabel>Analytics</SectionLabel>
          <h2 className="mt-7 text-[clamp(1.7rem,3.8vw,3.3rem)] leading-[1.08] font-display font-semibold tracking-tightest2 max-w-[20ch]">
            The shape of fraud at scale.
          </h2>
        </div>
        <DemoBadge />
      </div>

      {/* KPIs */}
      <div className="mt-14 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-px bg-white/6 rounded-2xl overflow-hidden">
        {kpis.map((k, i) => (
          <motion.div
            key={k.label}
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: i * 0.07 }}
            className="bg-ink-950 p-6 md:p-7"
          >
            <div className="text-[10.5px] uppercase tracking-[0.2em] text-brand-white/40">{k.label}</div>
            <div className="mt-2 text-3xl md:text-4xl font-display font-semibold tnum leading-none" style={{ color: k.color }}>
              {k.value}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 grid md:grid-cols-2 gap-6">
        <Panel title="Fraud Probability Distribution" subtitle="Accounts grouped by GNN output prob." demo>
          {analytics ? (
            <DistributionBar buckets={analytics.fraudProbabilityDistribution} highlight={4} />
          ) : <Skeleton />}
          <Row x={["> 80%", "0%"]} />
        </Panel>

        <Panel title="Transaction Volume — 28 Days" subtitle="Legitimate vs suspicious daily flow." demo>
          {analytics ? <TimeSeries data={analytics.transactionVolume} /> : <Skeleton />}
          <div className="flex gap-5 text-[11px] text-brand-white/55 mt-2">
            <span className="flex items-center gap-1.5"><i className="w-2 h-2 rounded-full bg-brand-blue inline-block" />Legitimate</span>
            <span className="flex items-center gap-1.5"><i className="w-2 h-2 rounded-full bg-brand-red inline-block" />Suspicious</span>
          </div>
        </Panel>

        <Panel title="Account Risk Distribution" subtitle={`Total ${network ? fmtInt(network.stats.accountsAnalyzed) : "—"} accounts`} demo>
          {analytics ? <RiskDonut data={analytics.riskDistribution} /> : <Skeleton />}
          <div className="flex flex-wrap gap-3 text-[11px] mt-1">
            {(["normal", "suspicious", "high", "fraud"] as const).map((b) => (
              <span key={b} className="flex items-center gap-1.5 text-brand-white/55">
                <i className="w-2 h-2 rounded-full inline-block" style={{ background: ["#43d9a6", "#5ad3e6", "#f5b14a", "#ff5f6b"][["normal", "suspicious", "high", "fraud"].indexOf(b)] }} />
                {b}
              </span>
            ))}
          </div>
        </Panel>

        <Panel title="Fraud Ring Size Distribution" subtitle="How big is each detected ring?" demo>
          {analytics ? <Histogram data={analytics.ringSizeDistribution} /> : <Skeleton />}
          <Row x={["Ring Size →"]} />
        </Panel>
      </div>

      <div className="mt-6 grid md:grid-cols-3 gap-px bg-white/6 rounded-2xl overflow-hidden text-sm">
        {[
          { k: "Graph Density", v: analytics ? analytics.graphDensity.toFixed(4) : "—" },
          { k: "Avg. Node Degree", v: analytics ? analytics.avgDegree.toFixed(2) : "—" },
          { k: "Suspicious Spike Days", v: "3", note: "Of last 28 days" },
        ].map((s) => (
          <div key={s.k} className="bg-ink-950 p-6">
            <div className="text-[10.5px] uppercase tracking-[0.2em] text-brand-white/40">{s.k}</div>
            <div className="mt-2 text-2xl font-display font-semibold tnum">{s.v}</div>
            {s.note && <div className="mt-1 text-[11px] text-brand-white/40">{s.note}</div>}
          </div>
        ))}
      </div>
    </section>
  );
}

function Panel({ title, subtitle, children, demo }: { title: string; subtitle?: string; children: React.ReactNode; demo?: boolean }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.015] p-6 md:p-7 flex flex-col">
      <div className="flex items-start justify-between mb-4 gap-3">
        <div>
          <div className="text-sm font-medium">{title}</div>
          {subtitle && <div className="text-[11px] text-brand-white/40 mt-0.5">{subtitle}</div>}
        </div>
        {demo && <span className="text-[9.5px] uppercase tracking-[0.18em] text-brand-amber/70">demo</span>}
      </div>
      <div className="aspect-[2/1]">{children}</div>
      <div className="mt-1">{children && Array.isArray((children as any).props?.children) ? null : null}</div>
    </div>
  );
}

function Skeleton() {
  return <div className="w-full h-full rounded-lg bg-white/[0.03] animate-pulse" />;
}

function Row({ x }: { x: string[] }) {
  return (
    <div className="flex justify-between text-[10px] text-brand-white/40 mt-2 font-mono">
      <span>{x[0]}</span>
      <span>{x[1]}</span>
    </div>
  );
}
