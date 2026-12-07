import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const BADGE_BASE =
  "inline-flex max-w-full items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.16em]";

export function SectionBadge({
  children,
  light = false,
  align = "left",
  className = "",
}) {
  const lineClass = light ? "bg-[#7cc4fa]" : "bg-primary";

  return (
    <span
      data-section-badge
      className={cn(
        BADGE_BASE,
        light ? "text-[#7cc4fa]" : "text-primary",
        align === "center" && "justify-center",
        className
      )}
    >
      {align === "center" && (
        <span
          aria-hidden="true"
          data-badge-line="left"
          className={cn("h-[1.5px] w-7 shrink-0 sm:w-9", lineClass)}
        />
      )}
      <span>[ {children} ]</span>
      <span
        aria-hidden="true"
        data-badge-line="right"
        className={cn(
          "h-[1.5px] shrink-0",
          align === "center" ? "w-7 sm:w-9" : "w-8 sm:w-12",
          lineClass
        )}
      />
    </span>
  );
}

const BTN_BASE =
  "inline-flex items-center justify-center gap-2.5 rounded-xl px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer";

const BTN_VARIANTS = {
  outline:
    "border border-foreground/25 bg-background text-foreground hover:border-primary hover:bg-primary hover:text-white",
  primary:
    "border border-primary bg-primary text-white shadow-sm hover:border-[#1a78c2] hover:bg-[#1a78c2]",
  heroSolid:
    "border border-white bg-white text-[#061529] shadow-lg hover:bg-[#eff6ff]",
  heroGlass:
    "border border-white/30 bg-white/10 text-white backdrop-blur-md hover:border-white/60 hover:bg-white/20",
  ctaWhite:
    "border border-white bg-white text-[#0b3b6e] shadow-md hover:bg-slate-100",
  ctaOutline:
    "border border-white/45 bg-transparent text-white hover:border-white hover:bg-white hover:text-[#0b3b6e]",
};

export function ActionButton({
  href,
  children,
  variant = "outline",
  icon: Icon = ArrowUpRight,
  showIcon = true,
  className = "",
  onClick,
  ...rest
}) {
  const classes = cn(BTN_BASE, BTN_VARIANTS[variant] || BTN_VARIANTS.outline, className);
  const content = (
    <>
      <span>{children}</span>
      {showIcon && Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes} onClick={onClick} {...rest}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} onClick={onClick} {...rest}>
      {content}
    </button>
  );
}
