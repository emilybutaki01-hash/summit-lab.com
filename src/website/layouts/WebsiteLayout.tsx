import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { routes } from "@/config/routes.config";
import { WebsiteNavigation } from "@/website/navigation/WebsiteNavigation";
import { VisitorTracker } from "@/features/visitors/components/VisitorTracker";
import { SeoHead } from "@/website/seo/SeoHead";
import { CONTACT_DETAILS } from "@/features/contact/constants";
import { SocialLinksBar } from "@/shared/components/SocialLinksBar";
import {
  useWebsitePreferences,
} from "@/website/context/WebsitePreferences";

const exploreLinks = [
  { label: "Home", to: routes.home },
  { label: "About Us", to: routes.about },
  { label: "Services", to: routes.services },
  { label: "Partners", to: routes.partners },
  { label: "Gallery", to: routes.gallery },
  { label: "Blog", to: routes.blog },
  {
    label: "Download Brochure",
    to: "/documents/summit-brochure.pdf",
    download: "Summit-Lab-Brochure.pdf",
  },
];

const serviceLinks = [
  { label: "Professional Training", to: routes.trainings },
  { label: "Consultancy Services", to: routes.consultancy },
];

const legalLinks = [
  { label: "Privacy Policy", to: routes.privacyPolicy },
  { label: "Terms & Conditions", to: routes.termsAndConditions },
];

export function WebsiteLayout({ children }: { children: ReactNode }) {
  return <WebsiteShell>{children}</WebsiteShell>
}

function WebsiteShell({ children }: { children: ReactNode }) {
  const { language, setLanguage, t, theme } = useWebsitePreferences()

  return (
    <div className="public-theme flex min-h-svh flex-col bg-background text-foreground" data-theme={theme}>

      {/* Website navigation */}
      <SeoHead />
      <WebsiteNavigation />
      <VisitorTracker />

      {/* Main page content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Website footer */}
      <footer id="footer" className="scroll-mt-24 bg-[#004B37] text-white print:hidden">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-[4.5rem]">
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.9fr_1.25fr] lg:gap-10 xl:gap-16">
            <div>
              <img
                src="/logo.jpeg"
                alt="Summit Lab Training & Consultancy"
                className="h-14 w-auto max-w-[205px] object-contain object-left"
              />
              <div className="mt-6 h-px w-14 bg-[#A5CE39]" />
              <p className="mt-5 max-w-xs text-sm leading-7 text-white/70">
                {t("Building capable people and resilient organisations through practical training, consultancy and professional support.")}
              </p>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#A5CE39]">
                NITA Licence No. 1013
              </p>
              <SocialLinksBar tone="dark" className="mt-7 !justify-start !border-0 !bg-transparent !p-0 !shadow-none" />
            </div>

            <FooterLinkColumn title={t("Explore")} links={exploreLinks} t={t} />
            <FooterLinkColumn title={t("Our Services")} links={serviceLinks} t={t} />

            <div>
              <FooterHeading>{t("Contact Information")}</FooterHeading>
              <address className="mt-6 space-y-5 not-italic">
                {CONTACT_DETAILS.map((detail) => {
                  const Icon = detail.icon;
                  return (
                    <div key={detail.label} className="flex gap-3.5">
                      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#A5CE39]" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/45">
                          {t(detail.label)}
                        </p>
                        {"links" in detail ? (
                          <div className="mt-1 flex flex-wrap gap-x-2 text-sm leading-6 text-white/80">
                            {detail.links.map(({ value, href }, index) => (
                              <span key={href}>
                                {index > 0 && <span className="mr-2 text-white/35">/</span>}
                                <a href={href} className="transition-colors hover:text-[#A5CE39]">{value}</a>
                              </span>
                            ))}
                          </div>
                        ) : detail.href ? (
                          <a href={detail.href} className="mt-1 block break-words text-sm leading-6 text-white/80 transition-colors hover:text-[#A5CE39]">
                            {detail.value}
                          </a>
                        ) : (
                          <p className="mt-1 text-sm leading-6 text-white/80">{detail.value}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </address>
              <Link to={routes.contact} className="mt-6 inline-flex border-b border-[#A5CE39]/70 pb-1 text-sm font-semibold text-[#A5CE39] transition-colors hover:border-[#A5CE39] hover:text-white">
                {t("Visit our contact page")} <span aria-hidden="true" className="ml-2">↗</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Legal links and copyright */}
        <div className="border-t border-white/15">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">

            <p className="text-xs text-white/55">
              © {new Date().getFullYear()} Summit Lab Training &amp;
              Consultancy. {t("All rights reserved")}
            </p>

            <nav aria-label="Legal information">
              <ul className="flex flex-wrap gap-x-6 gap-y-3 text-xs text-white/55">
                {legalLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="transition-colors hover:text-[#A5CE39]"
                    >
                      {t(item.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

          </div>
        </div>

        <div className="border-t border-white/15">
          <div className="mx-auto flex max-w-7xl items-center justify-end px-5 py-3 sm:px-8 lg:px-10">
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-white/70">
              <span>{t("Language")}</span>
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value as "en" | "sw")}
                aria-label="Select language"
                className="rounded-md border border-white/20 bg-[#004B37] px-2 py-1 text-xs text-white outline-none transition-colors focus:border-[#A5CE39]"
              >
                <option value="en">{t("English")}</option>
                <option value="sw">{t("Kiswahili")}</option>
              </select>
            </label>
          </div>
        </div>

      </footer>
    </div>
  );
}

function FooterHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="border-l-2 border-[#A5CE39] pl-3 text-xs font-bold uppercase tracking-[0.16em] text-white">
      {children}
    </h3>
  );
}

function FooterLinkColumn({
  title,
  links,
  t,
}: {
  title: string;
  links: ReadonlyArray<{ label: string; to: string; download?: string }>;
  t: (text: string) => string;
}) {
  return (
    <div>
      <FooterHeading>{title}</FooterHeading>
      <ul className="mt-6 space-y-3.5 text-sm text-white/70">
        {links.map((item) => (
          <li key={item.label}>
            {item.download ? (
              <a
                href={item.to}
                download={item.download}
                className="transition-colors duration-200 hover:text-[#A5CE39]"
              >
              {t(item.label)}
              </a>
            ) : (
              <Link to={item.to} className="transition-colors duration-200 hover:text-[#A5CE39]">
                {t(item.label)}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
