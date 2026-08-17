import { LucideIcon } from "lucide-react";
import { forwardRef, ReactNode } from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "outline";
  icon?: LucideIcon;
  iconRight?: boolean;
  children: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", icon: Icon, iconRight = false, children, className = "", ...rest },
  ref
) {
  const base =
    "inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ease-apple select-none disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-brand-white text-ink-950 hover:bg-white",
    ghost: "text-brand-white/70 hover:text-white hover:bg-white/5",
    outline: "border border-white/15 text-brand-white/90 hover:border-white/40 hover:bg-white/5",
  };
  return (
    <button ref={ref} className={`${base} ${variants[variant]} ${className}`} {...rest}>
      {Icon && !iconRight && (
        <Icon size={15} strokeWidth={1.75} className="opacity-75" aria-hidden />
      )}
      <span>{children}</span>
      {Icon && iconRight && (
        <Icon size={15} strokeWidth={1.75} aria-hidden />
      )}
    </button>
  );
});
