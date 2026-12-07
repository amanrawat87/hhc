import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Building2,
  GraduationCap,
  Home,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Store,
  Users,
} from "lucide-react";

function formatAddressLines(raw) {
  const clean = String(raw || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .trim();
  if (!clean) {
    return ["U.G 20, Ansal Majestic Tower,", "Vikas Puri, New Delhi - 110018"];
  }
  const rawLines = clean
    .split(/\n+/)
    .map((line) => line.replace(/\s+,/g, ",").trim())
    .filter(Boolean);
  return rawLines.length ? rawLines : ["New Delhi, India"];
}

function SocialGlyph({ kind }) {
  const common = "h-3.5 w-3.5 shrink-0 text-[#5bb5f7] transition-colors duration-200 group-hover:text-white";
  if (kind === "facebook") {
    return (
      <svg className={common} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.7v3h2.6v8h3.2z" />
      </svg>
    );
  }
  if (kind === "instagram") {
    return (
      <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="18" height="18" x="3" y="3" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r=".85" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (kind === "linkedin") {
    return (
      <svg className={common} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M6.9 8.5a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8zM5.3 19.5h3.2V9.8H5.3v9.7zM10.5 9.8v9.7h3.2v-5.1c0-1.4.8-2.2 1.9-2.2 1.1 0 1.7.7 1.7 2.2v5.1h3.2v-5.8c0-2.8-1.5-4.2-3.7-4.2-1.7 0-2.7.9-3.1 1.7V9.8h-3.2z" />
      </svg>
    );
  }
  return (
    <svg className={common} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
    </svg>
  );
}

const SOCIAL_HOVER_STYLES = {
  instagram: {
    badgeOverlayClass:
      "bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285AEB_90%)]",
    badgeRingClass:
      "group-hover:border-[#fd5949]/60 group-hover:shadow-[0_0_16px_rgba(214,36,159,0.5)]",
    labelClass:
      "bg-gradient-to-r from-[#feda75] via-[#fa7e1e] to-[#d62976] bg-clip-text group-hover:text-transparent",
  },
  facebook: {
    badgeOverlayClass: "bg-[#1877F2]",
    badgeRingClass:
      "group-hover:border-[#4b9aff]/70 group-hover:shadow-[0_0_14px_rgba(24,119,242,0.5)]",
    labelClass: "group-hover:text-[#3b91ff]",
  },
  linkedin: {
    badgeOverlayClass: "bg-[#0A66C2]",
    badgeRingClass:
      "group-hover:border-[#3897f0]/70 group-hover:shadow-[0_0_14px_rgba(10,102,194,0.5)]",
    labelClass: "group-hover:text-[#3897f0]",
  },
  youtube: {
    badgeOverlayClass: "bg-[#FF0000]",
    badgeRingClass:
      "group-hover:border-[#ff5555]/70 group-hover:shadow-[0_0_14px_rgba(255,0,0,0.5)]",
    labelClass: "group-hover:text-[#ff4040]",
  },
};

const FOOTER_NAV_LINKS = [
  { key: "home", label: "Home", href: "/", icon: Home, isRoot: true },
  { key: "about-us", label: "About Us", href: "/about-us", icon: Building2 },
  { key: "proud-members", label: "Proud Members", href: "/our-proud-members", icon: Users },
  { key: "membership", label: "Membership", href: "/become-a-hhc-member", icon: Award },
  { key: "masterclasses", label: "Masterclasses", href: "/master-classes", icon: GraduationCap },
  { key: "vendors", label: "Vendors", href: "/vendors/star", icon: Store },
  { key: "contact-us", label: "Contact Us", href: "/contact-us", icon: MessageSquare },
];

export default function SiteFooter({ settings }) {
  const addressLines = formatAddressLines(settings?.address);

  const socialItems = [
    { key: "instagram", label: "Instagram", href: settings?.social?.instagram },
    { key: "facebook", label: "Facebook", href: settings?.social?.facebook },
    { key: "linkedin", label: "LinkedIn", href: settings?.social?.linkedin },
    { key: "youtube", label: "YouTube", href: settings?.social?.youtube },
  ].filter((item) => Boolean(String(item.href || "").trim()));

  return (
    <div data-site-footer>
      {/* Pre-Footer Rounded Obsidian CTA Container on Clean Light Surface */}
      <section
        data-footer-cta-section
        className="border-t border-slate-200/70 bg-gradient-to-b from-[#f4f8ff]/60 via-[#f8fbff] to-white py-[60px]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            data-footer-cta-card
            className="relative overflow-hidden rounded-3xl border border-[#2491e4]/25 bg-[#010308] shadow-[0_24px_60px_-15px_rgba(8,27,51,0.36)]"
          >
            <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-6 py-[60px] text-center sm:px-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-medium tracking-wide text-slate-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                <span className="h-2.5 w-2.5 rounded-full border-2 border-[#64c4ff] shadow-[0_0_8px_#2491e4]" />
                Join the Hospitality Fraternity
              </span>

              <h2 className="mt-5 bg-gradient-to-b from-white via-white to-slate-400 bg-clip-text text-4xl font-semibold leading-[1.08] tracking-tight text-transparent sm:text-5xl lg:text-[54px]">
                Connect &amp; Grow With
                <span className="block">India&apos;s Hospitality Club.</span>
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-400">
                Uniting hoteliers, executive chefs, hospitality entrepreneurs,
                students, and verified B2B service partners across one collaborative
                network.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/become-a-hhc-member"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[radial-gradient(ellipse_at_bottom,#8cd9ff_0%,#2491e4_52%,#1155b2_100%)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-white shadow-[0_0_32px_rgba(36,145,228,0.45),inset_0_1px_0_rgba(255,255,255,0.45)] transition hover:-translate-y-0.5 hover:shadow-[0_0_42px_rgba(77,182,255,0.65)]"
                >
                  <span>Join Membership</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/become-a-hhc-vendor-member"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-slate-200 transition hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/[0.08]"
                >
                  <span>Register as Vendor</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Left & Right Glowing Crescent Ring Arcs */}
            <div
              data-footer-cta-arcs
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              {/* Left Glowing Half-Ring */}
              <svg
                viewBox="0 0 360 360"
                className="absolute -left-44 top-1/2 h-[250px] w-[250px] -translate-y-[52%] opacity-40 [mask-image:linear-gradient(215deg,transparent_26%,rgba(0,0,0,0.75)_56%,black_100%)] sm:-left-28 sm:h-[320px] sm:w-[320px] sm:opacity-85 lg:-left-20 lg:h-[340px] lg:w-[340px]"
              >
                <defs>
                  <linearGradient id="ctaArcLeft" x1="15%" y1="90%" x2="85%" y2="15%">
                    <stop offset="0%" stopColor="#63c5ff" stopOpacity="1" />
                    <stop offset="52%" stopColor="#2491e4" stopOpacity="0.88" />
                    <stop offset="88%" stopColor="#0f3c82" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#010308" stopOpacity="0" />
                  </linearGradient>
                  <filter id="ctaArcGlowL" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="12" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <circle
                  cx="165"
                  cy="170"
                  r="118"
                  fill="none"
                  stroke="url(#ctaArcLeft)"
                  strokeWidth="42"
                  filter="url(#ctaArcGlowL)"
                />
              </svg>

              {/* Right Glowing Mirror Arc */}
              <svg
                viewBox="0 0 360 360"
                className="absolute -right-44 top-1/2 h-[250px] w-[250px] -translate-y-[44%] opacity-40 [mask-image:linear-gradient(35deg,transparent_26%,rgba(0,0,0,0.75)_56%,black_100%)] sm:-right-28 sm:h-[320px] sm:w-[320px] sm:opacity-85 lg:-right-20 lg:h-[340px] lg:w-[340px]"
              >
                <defs>
                  <linearGradient id="ctaArcRight" x1="85%" y1="10%" x2="15%" y2="85%">
                    <stop offset="0%" stopColor="#63c5ff" stopOpacity="1" />
                    <stop offset="52%" stopColor="#2491e4" stopOpacity="0.88" />
                    <stop offset="88%" stopColor="#0f3c82" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#010308" stopOpacity="0" />
                  </linearGradient>
                  <filter id="ctaArcGlowR" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="12" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <circle
                  cx="195"
                  cy="190"
                  r="118"
                  fill="none"
                  stroke="url(#ctaArcRight)"
                  strokeWidth="42"
                  filter="url(#ctaArcGlowR)"
                />
              </svg>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative overflow-hidden border-t border-white/10 bg-[#000000] text-slate-300">

      {/* Band 2: Clean 3-Zone Reference Footer Directory (Nav | Centered Follow & Social Tiles | Stacked Address) */}
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 lg:pt-14">
        <div
          data-footer-link-grid
          className="grid grid-cols-1 items-start gap-y-10 md:grid-cols-3 md:gap-x-8"
        >
          {/* Left Zone: Interactive Vertical Page Tabs With Icons & Gradient Hover */}
          <div className="flex flex-col items-center text-center md:items-start md:justify-self-start md:text-left">
            <ul className="flex flex-col items-center space-y-1 text-sm font-medium md:items-start">
              {FOOTER_NAV_LINKS.map((item) => {
                const TabIcon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      data-footer-nav-tab={item.key}
                      className={`group relative inline-flex items-center gap-2.5 overflow-hidden rounded-lg px-3 py-1.5 transition-all duration-200 hover:shadow-[0_6px_20px_-4px_rgba(36,145,228,0.6)] md:-ml-3 ${
                        item.isRoot
                          ? "text-slate-400 hover:text-white"
                          : "text-slate-200 hover:text-white"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-r from-[#5bb5f7] via-[#2491e4] to-[#1155b2] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-lg border border-white/25 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      />
                      <TabIcon className="relative z-10 h-3.5 w-3.5 shrink-0 text-[#5bb5f7] transition-colors duration-200 group-hover:text-white" />
                      <span className="relative z-10">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Center Zone: Contact Us (Email + Phone + Address with Icons) */}
          <div className="flex flex-col items-center text-center md:justify-self-center">
            <h4 className="text-sm font-medium text-white">Contact Us</h4>

            <div className="mt-4 flex flex-col items-center space-y-2.5 text-sm text-slate-300">
              {settings?.email1 && (
                <a
                  href={`mailto:${settings.email1}`}
                  className="group inline-flex items-center gap-2 transition hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#5bb5f7] transition group-hover:text-white" />
                  <span>{settings.email1}</span>
                </a>
              )}
              {settings?.phone1 && (
                <a
                  href={`tel:${settings.phone1}`}
                  className="group inline-flex items-center gap-2 transition hover:text-white"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#5bb5f7] transition group-hover:text-white" />
                  <span>{settings.phone1}</span>
                </a>
              )}
              <div className="inline-flex items-start justify-center gap-2 pt-0.5 text-slate-300">
                <MapPin className="mt-1 h-3.5 w-3.5 shrink-0 text-[#5bb5f7]" />
                <address className="text-center not-italic leading-relaxed">
                  {addressLines.map((line, idx) => (
                    <span key={idx} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </div>
            </div>
          </div>

          {/* Right Zone: Follow Us Social Media Links */}
          <div className="flex flex-col items-center text-center md:items-start md:justify-self-end md:text-left">
            <h4 className="text-sm font-medium text-white">Follow us</h4>
            {socialItems.length > 0 && (
              <ul className="mt-3.5 inline-flex flex-col items-start space-y-2.5 text-sm font-medium text-slate-200">
                {socialItems.map((item) => {
                  const brand = SOCIAL_HOVER_STYLES[item.key] || SOCIAL_HOVER_STYLES.linkedin;
                  return (
                    <li key={item.key}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-social-link={item.key}
                        className="group inline-flex items-center gap-2.5 transition"
                      >
                        <span
                          className={`relative inline-flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.08] transition-all duration-200 ${brand.badgeRingClass}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${brand.badgeOverlayClass}`}
                          />
                          <span className="relative z-10 inline-flex items-center justify-center">
                            <SocialGlyph kind={item.key} />
                          </span>
                        </span>
                        <span className={`transition-colors duration-200 ${brand.labelClass}`}>
                          {item.label}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Band 3: Flat Monumental Brand Wordmark + Animated HHC Blue Smiley */}
      <div
        aria-hidden="true"
        data-footer-watermark
        className="mx-auto mt-14 w-full max-w-7xl select-none overflow-hidden px-4 pb-2 sm:mt-16 sm:px-6 lg:px-8"
      >
        <svg
          viewBox="0 0 1200 138"
          preserveAspectRatio="xMidYMid meet"
          className="block h-auto w-full"
        >
          <defs>
            <linearGradient id="hhcSmileyFlatBlue" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#69c5ff" />
              <stop offset="55%" stopColor="#2491e4" />
              <stop offset="100%" stopColor="#146ad1" />
            </linearGradient>

            <g id="hhcSmileShape">
              <path
                d="M1096 63 Q1140 146 1184 63"
                fill="none"
                strokeWidth="9.5"
                strokeLinecap="round"
              />
              <path
                d="M1091 66 Q1096 58 1102 62"
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M1178 62 Q1184 58 1189 66"
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </g>
          </defs>

          <text
            x="2"
            y="105"
            textAnchor="start"
            fill="#ffffff"
            style={{
              fontFamily: "var(--font-plus-jakarta), sans-serif",
              fontSize: "117px",
              fontWeight: 800,
              letterSpacing: "-0.04em",
            }}
          >
            Happy Hotelier Club
          </text>

          {/* Animated HHC Signature Smiley Face (Left-Right Glance + Eye Blink) */}
          <g data-footer-smiley>
            {[1114, 1166].map((eyeCx) => (
              <g key={eyeCx} className="hhc-eye-look">
                <g className="hhc-eye-blink">
                  <ellipse cx={eyeCx} cy="37" rx="11.5" ry="18" fill="url(#hhcSmileyFlatBlue)" />
                  <g className="hhc-eye-glint">
                    <ellipse
                      cx={eyeCx - 3.6}
                      cy="29.8"
                      rx="3.2"
                      ry="5"
                      fill="#ffffff"
                      fillOpacity="0.88"
                      transform={`rotate(-12 ${eyeCx - 3.6} 29.8)`}
                    />
                  </g>
                </g>
              </g>
            ))}

            <g className="hhc-smile-sway">
              <use href="#hhcSmileShape" stroke="url(#hhcSmileyFlatBlue)" />
            </g>
          </g>
        </svg>
      </div>

      {/* Band 4: Bottom Copyright & Developer Credit Row */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          data-footer-copyright
          className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.08] py-4 text-[12px] text-slate-400 sm:flex-row"
        >
          <p>© {new Date().getFullYear()} Happy Hotelier Club. All rights reserved.</p>
          <p>
            Developed by{" "}
            <a
              href="https://www.thewebtycoons.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-200 transition hover:text-[#7cc4fa]"
            >
              Web Tycoons
            </a>
          </p>
        </div>
      </div>
    </footer>
    </div>
  );
}
