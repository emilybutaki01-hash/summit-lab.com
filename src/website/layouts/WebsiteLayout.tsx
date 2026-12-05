import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { routes } from "@/config/routes.config";
import { WebsiteNavigation } from "@/website/navigation/WebsiteNavigation";
import { VisitorTracker } from "@/features/visitors/components/VisitorTracker";
import { SeoHead } from "@/website/seo/SeoHead";

const footerLinks: { label: string; to: string; download?: string }[] = [
  { label: "About Summit Lab", to: routes.about },
  { label: "Services", to: routes.services },
  { label: "Our Clients & Partners", to: routes.partners },
  { label: "Gallery", to: routes.gallery },
  { label: "Trainings", to: "/trainings" },
  { label: "Consultancy", to: "/consultancy" },
  { label: "Blog", to: "/blog" },
  { label: "Research & Insights", to: routes.publicSurveys },
  { label: "Contact", to: routes.contact },
  {
    label: "Download Brochure",
    to: "/documents/summit-brochure.pdf",
    download: "Summit-Lab-Brochure.pdf",
  },
];

const legalLinks = [
  { label: "Privacy Policy", to: routes.privacyPolicy },
  { label: "Terms & Conditions", to: routes.termsAndConditions },
  { label: "Disclaimer", to: routes.disclaimer },
];

export function WebsiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-white">

      {/* Website navigation */}
      <SeoHead />
      <WebsiteNavigation />
      <VisitorTracker />

      {/* Main page content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Website footer */}
      <footer className="bg-[#A5CE39] text-[#1D2220] print:hidden">

        {/* Main footer */}
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-16">

          {/* Company identity */}
          <div className="lg:col-span-2">
            <img
              src="/logo.jpeg"
              alt="Summit Lab Training & Consultancy"
              className="h-16 w-auto max-w-[200px] object-contain"
            />

            <p className="mt-5 max-w-md text-sm leading-7 text-[#292D2B]">
              We help organisations develop the people, capabilities and
              systems they need to perform better and achieve lasting results.
            </p>

            <div className="mt-6 h-1 w-12 bg-[#168447]" />
          </div>

          {/* Public links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#1D2220]">
              Explore Summit Lab
            </h3>

            <ul className="mt-5 space-y-4 text-sm text-[#292D2B]">
              {footerLinks.map((item) => (
                <li key={item.label}>
                  {item.download ? (
                    <a
                      href={item.to}
                      download={item.download}
                      className="transition-colors hover:text-[#1D2220]"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      to={item.to}
                      className="transition-colors hover:text-[#1D2220]"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Legal links and copyright */}
        <div className="border-t border-[#1D2220]/20">
          <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-6 sm:px-8 lg:flex-row lg:items-center lg:justify-between">

            <p className="text-xs text-[#292D2B]">
              © {new Date().getFullYear()} Summit Lab Training &amp;
              Consultancy. All rights reserved.
            </p>

            <nav aria-label="Legal information">
              <ul className="flex flex-wrap gap-x-6 gap-y-3 text-xs text-[#292D2B]">
                {legalLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="transition-colors hover:text-[#1D2220]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <p className="text-xs font-medium text-[#292D2B]">
              Training · Consultancy · Coaching
            </p>

          </div>
        </div>

      </footer>
    </div>
  );
}
