import { Link } from "react-router-dom";
import { routes } from "@/config/routes.config";

export default function TrainingInquiry() {
  return (
    <section className="relative isolate overflow-hidden bg-[#004B37] px-5 pt-9 pb-28 text-white sm:px-8 sm:pb-32 lg:px-12 lg:py-10 lg:pb-28">
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-36 w-full"
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
      >
        <path
          d="M0 75C180 8 365 13 575 71s355 91 535 35 238-76 330-45v139H0Z"
          fill="#087653"
          opacity="0.5"
        />
        <path
          d="M0 113c202-66 365-48 580 7s350 96 540 48 238-71 320-40v112H0Z"
          fill="#0B805D"
          opacity="0.65"
        />
        <path
          d="M0 160c185-67 370-53 580-4s348 76 536 31 246-55 324-30v43H0Z"
          fill="#168E69"
          opacity="0.6"
        />
      </svg>

      <div className="relative mx-auto flex max-w-7xl flex-col gap-5 sm:gap-6 lg:flex-row lg:items-center lg:gap-8">
        <div className="lg:w-[42%]">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#D4EBDD]">
            Training Enquiry
          </p>
          <h2 className="section-title mt-2 font-serif text-white">
            Invest in Skills. Build a Stronger Organisation.
          </h2>
        </div>

        <p className="max-w-md text-xs leading-5 text-[#E1F0E7] sm:text-sm sm:leading-6 lg:flex-1 lg:border-l lg:border-[#73A995] lg:py-3 lg:pl-7">
          Explore our training programmes or enquire about customised learning
          solutions for your organisation.
        </p>

        <Link
          to={routes.contact}
          className="inline-flex min-h-11 shrink-0 items-center justify-center self-start rounded-md bg-[#EAF8ED] px-5 py-2.5 text-sm font-semibold text-[#004B37] transition-colors hover:bg-white"
        >
          Enquire About Training
        </Link>
      </div>
    </section>
  );
}
