import { motion } from "framer-motion";

export function DemoBadge({ label = "Demo Data" }: { label?: string }) {
  return (
    <span
      className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-brand-amber/90"
      aria-label="Demo data"
    >
      <motion.span
        className="inline-block w-1.5 h-1.5 rounded-full bg-brand-amber"
        animate={{ opacity: [0.35, 1, 0.35] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
      {label}
    </span>
  );
}
