import { CONTACT_DETAILS } from "../constants"
import { useWebsitePreferences } from "@/website/context/WebsitePreferences"

const LINK_CLASS =
  "text-white underline decoration-white/40 underline-offset-4 hover:decoration-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"

export function ContactDetailsCard() {
  const { t } = useWebsitePreferences()
  return (
    <aside
      aria-label="Summit Lab contact details"
      className="relative overflow-hidden bg-[#1D2220] p-7 text-white sm:p-9"
    >
      <svg aria-hidden="true" viewBox="0 0 600 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full">
        <path fill="#12684a" fillOpacity="0.55" d="M0 90C120 40 240 140 380 100S540 40 600 80V200H0Z" />
        <path fill="#3f9b78" fillOpacity="0.4" d="M0 140C140 100 260 180 400 150S540 110 600 140V200H0Z" />
      </svg>

      <div className="relative">
        <h2 className="section-title font-serif text-white">Summit Lab Training &amp; Consultancy</h2>
        <div className="my-6 h-px bg-white/25" />

        <address className="space-y-6 pb-12 not-italic">
          {CONTACT_DETAILS.map((detail) => (
            <div key={detail.label} className="flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center border border-white/20 bg-white/5 text-[#A5CE39]">
                <detail.icon aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/70">{t(detail.label)}</p>
                {"links" in detail ? (
                  <div className="mt-1 flex flex-wrap gap-x-2 text-[15px] leading-relaxed">
                    {detail.links.map(({ value, href }, index) => (
                      <span key={href}>
                        {index > 0 && <span aria-hidden="true" className="mr-2 text-white/50">/</span>}
                        <a href={href} className={LINK_CLASS}>{value}</a>
                      </span>
                    ))}
                  </div>
                ) : detail.href ? (
                  <a href={detail.href} className={`mt-1 inline-block break-words text-[15px] leading-relaxed ${LINK_CLASS}`}>
                    {detail.value}
                  </a>
                ) : (
                  <p className="mt-1 text-[15px] leading-relaxed text-white">{detail.value}</p>
                )}
              </div>
            </div>
          ))}
        </address>
      </div>
    </aside>
  )
}
