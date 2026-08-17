import { motion } from "framer-motion";
import { SectionLabel } from "../components/SectionLabel";
import { useInView } from "../hooks/useInView";
import { DemoBadge } from "../components/DemoBadge";

export function Methodology() {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <section id="methodology" ref={ref} className="relative px-6 md:px-10 py-32 md:py-44 max-w-[1280px] mx-auto">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <SectionLabel>Methodology</SectionLabel>
          <h2 className="mt-7 text-[clamp(1.7rem,3.8vw,3.3rem)] leading-[1.08] font-display font-semibold tracking-tightest2 max-w-[22ch]">
            How the network tells us what transactions cannot.
          </h2>
        </div>
        <DemoBadge />
      </div>

      <div className="mt-14 grid lg:grid-cols-3 gap-6">
        <Card title="Dataset" delay={0}>
          <p className="text-sm leading-relaxed text-brand-white/65">
            A synthesized financial transaction log generated inside the project to avoid licensing & privacy issues.
            Each row records a transfer between two entities plus the merchant, device fingerprint, and IP involved.
          </p>
          <pre className="mt-4 text-[11.5px] font-mono leading-relaxed text-brand-white/80 whitespace-pre-wrap">
{`transaction_id
sender_account   →   receiver_account
amount, timestamp, currency
merchant_id
device_id
ip_address
location
is_fraud   (synthetic label)`}
          </pre>
          <div className="mt-3 text-[11px] text-brand-white/40">~10,000 transactions · ~1,000 accounts · multiple fraud rings</div>
        </Card>

        <Card title="Graph Representation" delay={1}>
          <pre className="text-[12px] font-mono leading-relaxed text-brand-white/85 whitespace-pre-wrap">
{`G = (V, E)

V  entities  ∈ {
       Customer Account,
       Merchant,
       Device Fingerprint,
       IP Address,
       Beneficiary
}

E  relationships  ∈ {
       transaction,
       transfer,
       shared_device,
       shared_ip,
       common_beneficiary
}`}
          </pre>
          <p className="mt-4 text-sm text-brand-white/65 leading-relaxed">
            Edges are heterogeneous — different relations carry different signals; the GNN learns a per-relation aggregation.
          </p>
        </Card>

        <Card title="GNN Forward Pass" delay={2}>
          <ol className="text-sm text-brand-white/75 space-y-2 list-none">
            <Step n="1" t="Message Passing" d="Each node aggregates neighbor features h_u → h_v over K hops." />
            <Step n="2" t="Node Embeddings" d="Layer ℓ+1 produces a 128-dim embedding per node." />
            <Step n="3" t="Classification" d="Sigmoid readout scores each node with fraud probability p_v." />
            <Step n="4" t="Community Detection" d="Cluster embeddings (e.g., Louvain) to find tight communities." />
            <Step n="5" t="Ring Identification" d="Mark high-density clusters with high mean p_v as fraud rings." />
          </ol>
        </Card>

        <Card title="What Makes a Ring" delay={3}>
          <p className="text-sm text-brand-white/65 leading-relaxed">
            A <span className="text-brand-red">fraud ring</span> is a subgraph where:
          </p>
          <ul className="mt-3 space-y-1.5 text-sm text-brand-white/80">
            <li className="flex gap-2"><span className="text-brand-red">›</span> Accounts are tightly interconnected.</li>
            <li className="flex gap-2"><span className="text-brand-red">›</span> Multiple shared identifiers (device / IP).</li>
            <li className="flex gap-2"><span className="text-brand-red">›</span> Transfers form cycles (money laundering).</li>
            <li className="flex gap-2"><span className="text-brand-red">›</span> Amounts spike & timing clusters abnormally.</li>
            <li className="flex gap-2"><span className="text-brand-red">›</span> GNN flags members with p ≥ θ fraud threshold.</li>
          </ul>
        </Card>

        <Card title="Engineering" delay={4}>
          <ul className="text-sm text-brand-white/75 space-y-2 list-none">
            <li className="flex gap-2"><span className="text-brand-cyan">›</span> PyTorch Geometric / GraphSAGE backbone.</li>
            <li className="flex gap-2"><span className="text-brand-cyan">›</span> FastAPI serves /api/network, /api/fraud-rings, /api/analyze.</li>
            <li className="flex gap-2"><span className="text-brand-cyan">›</span> Frontend renders WebGL via @react-three/fiber.</li>
            <li className="flex gap-2"><span className="text-brand-cyan">›</span> Demo mode keeps the UI fully functional offline.</li>
          </ul>
        </Card>

        <Card title="Threats to Validity" delay={5}>
          <p className="text-sm text-brand-white/65 leading-relaxed">
            All numbers shown are <span className="text-brand-amber">demo data</span>. Replacing the synthetic generator with a real
            trained model and labeled dataset is a one-call change in the backend (see README §Future).
          </p>
          <p className="mt-3 text-sm text-brand-white/65 leading-relaxed">
            Treat deployment claims, AUC figures, and ring counts as illustrative, not measured.
          </p>
        </Card>
      </div>
    </section>
  );
}

function Card({ title, delay, children }: { title: string; delay: number; children: React.ReactNode }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: delay * 0.08 }}
      className="rounded-2xl p-7 border border-white/8 bg-white/[0.015]"
    >
      <div className="text-[11px] uppercase tracking-[0.3em] text-brand-cyan/70 mb-4">{title}</div>
      {children}
    </motion.div>
  );
}

function Step({ n, t, d }: { n: string; t: string; d: string }) {
  return (
    <li className="flex gap-3">
      <span className="font-mono text-[10px] text-brand-cyan/70 mt-0.5 tracking-widest">{n}</span>
      <div>
        <div className="font-medium">{t}</div>
        <div className="text-[12px] text-brand-white/50 leading-relaxed">{d}</div>
      </div>
    </li>
  );
}
