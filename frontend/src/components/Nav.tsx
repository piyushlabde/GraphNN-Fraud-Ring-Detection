import { ArrowRight } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "./Button";

const items = [
  { label: "Overview", href: "#overview" },
  { label: "Network", href: "#network" },
  { label: "Detection", href: "#detection" },
  { label: "Fraud Rings", href: "#rings" },
  { label: "Analytics", href: "#analytics" },
  { label: "Methodology", href: "#methodology" },
];

export function Nav() {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 120], [0.0, 1]);
  const bg = useTransform(opacity, (o) => `rgba(5,6,8,${0.72 * o})`);
  const blur = useTransform(opacity, (o) => `${10 * o}px`);

  function go(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    e.preventDefault();
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <motion.header
      className="fixed top-0 inset-x-0 z-50"
      style={{ background: bg, backdropFilter: blur, WebkitBackdropFilter: blur }}
    >
      <div className="max-w-[1320px] mx-auto px-6 md:px-10 h-14 flex items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5" onClick={(e) => go(e, "#top")}>
          <Logo />
          <span className="font-display font-semibold tracking-tight text-[15px] text-brand-white">
            GRAPHNET
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-7 text-[12.5px] tracking-wide text-brand-white/55">
          {items.map((it) => (
            <a
              key={it.href}
              href={it.href}
              onClick={(e) => go(e, it.href)}
              className="hover:text-brand-white transition-colors"
            >
              {it.label}
            </a>
          ))}
        </nav>

        <a href="#network" onClick={(e) => go(e, "#network")}>
          <Button variant="outline" icon={ArrowRight} iconRight className="text-[12.5px]">
            Launch Analysis
          </Button>
        </a>
      </div>
    </motion.header>
  );
}

function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden>
      <g stroke="#5ad3e6" strokeWidth="1.4" opacity="0.85">
        <line x1="8" y1="9" x2="16" y2="16" />
        <line x1="16" y1="16" x2="24" y2="9" />
        <line x1="16" y1="16" x2="8" y2="23" />
        <line x1="16" y1="16" x2="24" y2="23" />
      </g>
      <g fill="#5ad3e6">
        <circle cx="8" cy="9" r="1.8" />
        <circle cx="24" cy="9" r="1.8" />
        <circle cx="16" cy="16" r="2.6" />
        <circle cx="8" cy="23" r="1.8" />
        <circle cx="24" cy="23" r="1.8" />
      </g>
      <circle cx="8" cy="9" r="0.7" fill="#ff5f6b" />
      <circle cx="24" cy="9" r="0.7" fill="#ff5f6b" />
    </svg>
  );
}
