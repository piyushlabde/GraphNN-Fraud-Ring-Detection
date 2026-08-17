export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-brand-cyan text-[11px] uppercase tracking-[0.3em]">
      <span className="h-px w-6 bg-brand-cyan/50" />
      <span>{children}</span>
    </div>
  );
}
