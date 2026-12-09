type SocialPlatform = "LinkedIn" | "X" | "YouTube" | "Instagram" | "Facebook" | "RSS";

export type SocialLink = {
  label: string;
  href?: string;
  platform: SocialPlatform;
};

const socialLinks: SocialLink[] = [
  { label: "LinkedIn", platform: "LinkedIn" },
  { label: "X", platform: "X" },
  { label: "YouTube", platform: "YouTube" },
  { label: "Instagram", platform: "Instagram" },
  { label: "Facebook", platform: "Facebook" },
  { label: "RSS", platform: "RSS" },
];

const tones = {
  light: {
    wrap: "border-[#126C39]/15 bg-white shadow-[0_8px_30px_-12px_rgba(18,108,57,0.25)]",
    label: "text-[#126C39]",
    divider: "bg-[#126C39]/20",
    btn: "bg-[#126C39]/[0.08] text-[#292D2B] hover:bg-[#126C39] hover:text-white hover:shadow-lg hover:shadow-[#126C39]/30",
    tip: "bg-[#292D2B] text-white",
  },
  dark: {
    wrap: "border-white/15 bg-white/5 backdrop-blur",
    label: "text-[#8FE0B0]",
    divider: "bg-white/20",
    btn: "bg-white/10 text-white hover:bg-white hover:text-[#126C39] hover:shadow-lg hover:shadow-black/30",
    tip: "bg-white text-[#292D2B]",
  },
};

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  const fillProps = { "aria-hidden": true, className: "size-[18px]", fill: "currentColor", viewBox: "0 0 24 24" };
  const strokeProps = {
    ...fillProps,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.9,
  };

  switch (platform) {
    case "LinkedIn":
      return (
        <svg {...fillProps}>
          <path d="M6.9 9.5H3.8V20h3.1V9.5ZM5.3 4.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM20.2 20v-5.8c0-3.1-1.7-4.9-4.1-4.9-1.3 0-2.3.7-2.8 1.5V9.5h-3.1V20h3.1v-5.6c0-1.5.8-2.4 2-2.4s1.8.9 1.8 2.4V20h3.1Z" />
        </svg>
      );
    case "X":
      return (
        <svg {...fillProps}>
          <path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.2 4.7H5.4l11.3 14.5Z" />
        </svg>
      );
    case "YouTube":
      return (
        <svg {...fillProps}>
          <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
        </svg>
      );
    case "Instagram":
      return (
        <svg {...strokeProps}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "Facebook":
      return (
        <svg {...fillProps}>
          <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.7c0-.9.3-1.5 1.5-1.5h1.5V4.5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.3H8v3h2.6V21h2.9Z" />
        </svg>
      );
    case "RSS":
      return (
        <svg {...strokeProps}>
          <circle cx="5.5" cy="18.5" r="1.2" fill="currentColor" stroke="none" />
          <path d="M4.5 11a8.5 8.5 0 0 1 8.5 8.5M4.5 4.5A15 15 0 0 1 19.5 19.5" />
        </svg>
      );
  }
}

export function SocialLinksBar({
  links = socialLinks,
  tone = "light",
  className = "",
}: {
  links?: SocialLink[];
  tone?: "light" | "dark";
  className?: string;
}) {
  const t = tones[tone];
  const btnBase =
    "relative grid size-10 place-items-center rounded-full transition-all duration-300 ease-out motion-safe:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447]";

  return (
    <nav
      aria-label="Stay connected"
      className={`inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-full border px-3 py-2 sm:pl-6 ${t.wrap} ${className}`}
    >
      <span className={`text-xs font-bold uppercase tracking-[0.18em] ${t.label}`}>Stay connected</span>
      <span aria-hidden className={`hidden h-6 w-px sm:block ${t.divider}`} />
      <ul className="flex items-center gap-2">
        {links.map(({ label, href, platform }) => (
          <li key={label} className="group relative">
            {href ? (
              <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={`${btnBase} ${t.btn}`}>
                <SocialIcon platform={platform} />
              </a>
            ) : (
              <span
                role="img"
                aria-label={`${label} profile coming soon`}
                className={`${btnBase} cursor-default opacity-60 ${t.btn}`}
              >
                <SocialIcon platform={platform} />
              </span>
            )}
            <span
              aria-hidden
              className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 ${t.tip}`}
            >
              {href ? label : `${label} · soon`}
            </span>
          </li>
        ))}
      </ul>
    </nav>
  );
}