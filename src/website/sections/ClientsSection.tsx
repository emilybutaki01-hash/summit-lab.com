import { PartnerShowcase } from "@/website/components/PartnerShowcase";
import { Link } from "react-router-dom";
import { routes } from "@/config/routes.config";

export function ClientsSection() {
  return (
    <section id="clients" aria-labelledby="clients-title" className="scroll-mt-24 bg-white">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <div className="mx-auto mb-10 max-w-2xl">
          <div className="flex items-center gap-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#168447]">
              Our Clients
            </p>
            <span aria-hidden="true" className="h-px w-20 bg-[#78A895]" />
          </div>

          <h2 id="clients-title" className="page-title mt-3 font-serif text-[#064B3B]">
            Trusted by Organisations
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-6 text-[#082F2A] sm:text-base sm:leading-7">
            Summit Lab&apos;s client portfolio reflects engagement with organisations
            operating in different professional and economic environments. We value the
            relationships we have established with organisations across different sectors.
          </p>
        </div>

        <PartnerShowcase />

        <div className="mt-8 text-center">
          <Link
            to={routes.partners}
            className="text-sm font-semibold text-[#168447] underline-offset-4 transition-colors hover:text-[#064B3B] hover:underline"
          >
            View all clients and partners
          </Link>
        </div>
      </div>
    </section>
  );
}
