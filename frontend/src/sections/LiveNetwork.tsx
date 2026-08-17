import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Crosshair } from "lucide-react";
import { NetworkCanvas } from "../three/NetworkCanvas";
import { SectionLabel } from "../components/SectionLabel";
import { useGraphData } from "../hooks/useGraphData";
import { fetchAccount } from "../api/client";
import type { AccountDetail } from "../data/types";
import { GraphNode, RiskBand } from "../data/types";
import { RISK_COLOR, RISK_LABEL, fmtUSD } from "../utils/colors";
import { RiskMeter } from "../components/RiskMeter";
import { DemoBadge } from "../components/DemoBadge";

type BandFilter = RiskBand | "all";
type TypeFilter = GraphNode["type"] | "all";

const BANDS: (RiskBand | "all")[] = ["all", "normal", "suspicious", "high", "fraud"];
const TYPES: (TypeFilter)[] = ["all", "account", "merchant", "device", "ip", "beneficiary"];

export function LiveNetwork() {
  const { network, loading } = useGraphData();
  const [band, setBand] = useState<BandFilter>("all");
  const [type, setType] = useState<TypeFilter>("all");
  const [query, setQuery] = useState("");
  const [focusId, setFocusId] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [detail, setDetail] = useState<AccountDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Search → locate matching node and focus
  const searchResults = useMemo(() => {
    if (!network || query.length < 2) return [];
    const q = query.trim().toUpperCase();
    return network.nodes.filter((n) => n.id.toUpperCase().includes(q) || n.community.toUpperCase().includes(q)).slice(0, 6);
  }, [network, query]);

  useEffect(() => {
    if (!selected) {
      setDetail(null);
      return;
    }
    setDetailLoading(true);
    let ok = true;
    fetchAccount(selected).then((d) => { if (ok) setDetail(d); }).finally(() => { if (ok) setDetailLoading(false); });
    return () => { ok = false; };
  }, [selected]);

  return (
    <section id="network" className="relative px-6 md:px-10 pt-28 pb-32 max-w-[1480px] mx-auto">
      <SectionLabel>Live Network Analysis</SectionLabel>
      <h2 className="mt-7 text-[clamp(1.7rem,3.8vw,3.3rem)] leading-[1.08] font-display font-semibold tracking-tightest2 max-w-[22ch]">
        Explore the network.
      </h2>
      <p className="mt-5 max-w-[64ch] text-brand-white/55 text-[15.5px] leading-relaxed">
        Rotate, zoom, and pan the graph. Filter by node type or risk level. Search an account ID and the camera flies
        to it. Click any node to inspect its risk profile.
      </p>

      {loading || !network ? (
        <div className="mt-12 h-[640px] rounded-2xl border border-white/8 bg-white/[0.015] flex items-center justify-center text-brand-white/40 text-sm">Loading network…</div>
      ) : (
        <div className="mt-12 grid lg:grid-cols-[1fr_360px] gap-6">
          {/* Canvas + search overlay */}
          <div className="relative h-[640px] rounded-2xl border border-white/8 overflow-hidden bg-ink-950">
            <NetworkCanvas
              nodes={network.nodes}
              edges={network.edges}
              focusId={focusId}
              filterBand={band}
              filterType={type}
              highlightedRing={null}
              enableControls
              interactive
              onNodeClick={(id) => { setSelected(id); }}
            />

            {/* Top center: search */}
            <div className="absolute top-4 left-4 right-4 z-10 flex justify-center">
              <div className="relative max-w-md w-full">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-white/40" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search account, transaction, device, or beneficiary…"
                  className="w-full h-10 pl-10 pr-10 rounded-full bg-ink-950/72 border border-white/12 backdrop-blur text-[13px] text-brand-white placeholder:text-brand-white/35 focus:outline-none focus:border-brand-cyan/40 transition-colors"
                  aria-label="Search the network"
                />
                {query && (
                  <button
                    onClick={() => { setQuery(""); setFocusId(null); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-white/40 hover:text-white"
                  >
                    <X size={14} />
                  </button>
                )}

                {/* Search dropdown */}
                <AnimatePresence>
                  {searchResults.length > 0 && query.length >= 2 && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="absolute mt-2 w-full rounded-xl bg-ink-900/95 backdrop-blur border border-white/10 p-1.5 z-20"
                    >
                      {searchResults.map((n) => (
                        <button
                          key={n.id}
                          className="w-full text-left rounded-lg px-3 py-2 hover:bg-white/5 flex items-center gap-3 group"
                          onClick={() => {
                            setSelected(n.id);
                            setFocusId(n.id);
                            setQuery("");
                          }}
                        >
                          <span className="w-2 h-2 rounded-full" style={{ background: RISK_COLOR[n.band] }} />
                          <div className="flex-1 min-w-0">
                            <div className="text-[13px] font-mono truncate">{n.id}</div>
                            <div className="text-[10px] uppercase tracking-wider text-brand-white/40">{n.type} · {n.community}</div>
                          </div>
                          <Crosshair size={13} className="text-brand-white/30 group-hover:text-brand-cyan/70" />
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom-left: filters */}
            <div className="absolute bottom-4 left-4 z-10 flex flex-wrap gap-2">
              <FilterGroup label="Risk" values={BANDS.map(b => b === "all" ? "All" : b)} active={band === "all" ? 0 : BANDS.indexOf(band)} onSelect={(i) => setBand(BANDS[i] as BandFilter)} />
              <FilterGroup label="Type" values={TYPES.map(t => t === "all" ? "All" : t)} active={type === "all" ? 0 : TYPES.indexOf(type)} onSelect={(i) => setType(TYPES[i] as TypeFilter)} />
            </div>

            <div className="absolute top-4 right-4 z-10">
              <DemoBadge />
            </div>
          </div>

          {/* Right side: live node detail */}
          <div className="rounded-2xl border border-white/8 bg-white/[0.015] p-6 min-h-[640px] flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <div className="text-[11px] uppercase tracking-[0.3em] text-brand-white/40">Node Inspector</div>
              {selected && <button onClick={() => { setSelected(null); setFocusId(null); }} className="text-brand-white/40 hover:text-white"><X size={14} /></button>}
            </div>

            {!selected ? (
              <EmptyState />
            ) : detailLoading ? (
              <div className="flex-1 grid place-items-center text-sm text-brand-white/40">Analyzing node…</div>
            ) : detail ? (
              <NodeDetail detail={detail} />
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
}

// ---- subcomponents ----------------------------------------------------

function FilterGroup({ label, values, active, onSelect }: { label: string; values: string[]; active: number; onSelect: (i: number) => void }) {
  return (
    <div className="flex items-center gap-1 rounded-full bg-ink-950/72 border border-white/10 backdrop-blur px-1.5 py-1">
      <span className="text-[10px] uppercase tracking-[0.2em] text-brand-white/40 pl-2 pr-1">{label}</span>
      {values.map((v, i) => (
        <button
          key={v}
          onClick={() => onSelect(i)}
          className={`px-2.5 py-1 rounded-full text-[11px] capitalize tracking-wide transition-colors ${
            active === i ? "bg-white text-ink-950" : "text-brand-white/65 hover:text-white"
          }`}
        >
          {v}
        </button>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
      <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center mb-4">
        <Crosshair size={18} className="text-brand-white/40" />
      </div>
      <div className="text-sm font-medium">Select a node in the graph</div>
      <div className="mt-1.5 text-[12px] text-brand-white/40 max-w-[26ch]">
        Or use the search bar to fly directly to any account, device, merchant, or beneficiary.
      </div>
    </div>
  );
}

function NodeDetail({ detail }: { detail: AccountDetail }) {
  return (
    <div className="flex-1">
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full" style={{ background: RISK_COLOR[detail.band], boxShadow: `0 0 10px ${RISK_COLOR[detail.band]}` }} />
        <div className="font-mono text-base font-medium">{detail.accountId}</div>
        <span className="ml-auto text-[10px] uppercase tracking-[0.18em] text-brand-white/40">{detail.type}</span>
      </div>
      <div className="mt-1 text-[11px] uppercase tracking-[0.2em] text-brand-white/40">
        {RISK_LABEL[detail.band]}
      </div>

      <div className="mt-5">
        <RiskMeter risk={detail.riskScore} band={detail.band} />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2">
        <StatBox label="Community" value={detail.community} mono />
        <StatBox label="Transactions" value={String(detail.transactions)} />
        <StatBox label="Connections" value={String(detail.connections)} />
        <StatBox label="Fraud Probability" value={`${Math.round(detail.fraudProbability * 100)}%`} />
      </div>

      <div className="mt-6">
        <div className="text-[11px] uppercase tracking-[0.22em] text-brand-white/40 mb-2">Recent Amounts</div>
        <div className="flex items-end h-16 gap-1.5">
          {detail.recentAmounts.map((a, i) => (
            <motion.div
              key={i}
              className="flex-1 rounded-t"
              style={{ background: `linear-gradient(180deg, ${RISK_COLOR[detail.band]}, ${RISK_COLOR[detail.band]}55)`, height: `${(a / Math.max(...detail.recentAmounts)) * 100}%` }}
              initial={{ height: 0 }}
              animate={{ height: `${(a / Math.max(...detail.recentAmounts)) * 100}%` }}
              transition={{ delay: i * 0.08 }}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-brand-white/40 font-mono">
          <span>≈ {fmtUSD(detail.recentAmounts[0] || 0)}</span>
          <span>≈ {fmtUSD(detail.recentAmounts[detail.recentAmounts.length - 1] || 0)}</span>
        </div>
      </div>

      {detail.flaggedSignals.length > 0 && (
        <div className="mt-6">
          <div className="text-[11px] uppercase tracking-[0.22em] text-brand-white/40 mb-2">Detection Signals</div>
          <div className="space-y-1">
            {detail.flaggedSignals.map((s) => (
              <div key={s} className="text-[12px] text-brand-white/75 flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-brand-red" /> {s}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatBox({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-lg border border-white/6 bg-ink-950/60 p-3">
      <div className="text-[10px] uppercase tracking-[0.18em] text-brand-white/40">{label}</div>
      <div className={`mt-1 text-base font-semibold tnum ${mono ? "font-mono" : ""}`}>{value}</div>
    </div>
  );
}
