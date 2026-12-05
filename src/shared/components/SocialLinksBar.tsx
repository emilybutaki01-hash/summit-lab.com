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

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  const commonProps = {
    "aria-hidden": true,
    className: "size-5",
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.8,
    viewBox: "0 0 24 24",
  };

  switch (platform) {
    case "LinkedIn":
      return (
        <svg {...commonProps}>
          <path d="M5 9.5V19M5 5.5v.1M9.5 19v-5.2c0-2.7 4.5-2.9 4.5 0V19M9.5 9.5V19M3.5 3.5h17v17h-17z" />
        </svg>
      );
    case "X":
      return (
        <svg {...commonProps}>
          <path d="m4 4 16 16M20 4 4 20" />
        </svg>
      );
    case "YouTube":
      return (
        <svg {...commonProps}>
          <rect x="2.5" y="5" width="19" height="14" rx="4" />
          <path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "Instagram":
      return (
        <svg {...commonProps}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.8" r=".7" fill="currentColor" stroke="none" />
        </svg>
      );
    case "Facebook":
      return (
        <svg {...commonProps}>
          <path d="M14.2 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.6 1.6-1.6h1.7V3.8c-.3 0-1.4-.1-2.7-.1-2.7 0-4.5 1.6-4.5 4.7V10H7.7v3h2.6v8" />
        </svg>
      );
    case "RSS":
      return (
        <svg {...commonProps}>
          <circle cx="5" cy="19" r="1" fill="currentColor" stroke="none" />
          <path d="M4 11a9 9 0 0 1 9 9M4 5a15 15 0 0 1 15 15" />
        </svg>
      );
  }
}

export function SocialLinksBar({
  links = socialLinks,
  className = "",
}: {
  links?: SocialLink[];
  className?: string;
}) {
  return (
    <nav
      aria-label="Stay connected"
      className={`flex flex-wrap items-center justify-end gap-x-5 gap-y-3 ${className}`}
    >
      <span className="text-base font-bold text-[#292D2B]">Stay connected:</span>
      <ul className="flex w-full flex-wrap items-center justify-end gap-x-7 sm:w-auto sm:gap-x-9">
        {links.map(({ label, href, platform }) => (
          <li key={label}>
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="inline-flex text-[#292D2B] transition-colors hover:text-[#126C39] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168447]"
              >
                <SocialIcon platform={platform} />
              </a>
            ) : (
              <span
                role="img"
                aria-label={`${label} profile placeholder`}
                title={`${label} profile coming soon`}
                className="inline-flex cursor-default text-[#292D2B]"
              >
                <SocialIcon platform={platform} />
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
