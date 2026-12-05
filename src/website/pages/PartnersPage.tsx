import { motion, useReducedMotion } from "motion/react";
import { PartnerShowcase } from "@/website/components/PartnerShowcase";

export default function PartnersPage() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <div className="bg-white text-[#082F2A]">
      {/* Intro */}
      <motion.section
        className="relative overflow-hidden bg-[#FBFDFB]"
        initial={prefersReducedMotion ? false : { opacity: 0.98, y: 5 }}
        whileInView={
          prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
        }
        transition={{
          duration: prefersReducedMotion ? 0 : 0.28,
          ease: "easeOut",
        }}
        viewport={{ once: true, amount: 0.2 }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-32 hidden h-72 w-[38rem] rounded-[50%] border-[4.5rem] border-[#E8F8EC]/60 sm:block"
        />

        <div className="relative mx-auto max-w-7xl px-5 pb-6 pt-8 sm:px-8 sm:pb-7 sm:pt-10 lg:px-12">
          <div className="flex items-center gap-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#064B3B]">
              Our Clients &amp; Partners
            </p>
            <span
              aria-hidden="true"
              className="h-px w-20 bg-[#78A895]"
            />
          </div>

          <h1 className="page-title mt-3 max-w-4xl font-serif text-[#064B3B]">
            Trusted Across Different Industries and Organisations
          </h1>

          <div className="mt-4 max-w-2xl space-y-2 text-sm leading-5 text-[#082F2A] sm:text-base sm:leading-6">
            <p>
              Summit Lab&apos;s client portfolio reflects engagement with
              organisations operating in different professional and economic
              environments.
            </p>
            <p>
              We value the relationships we have established with organisations
              across different sectors. These relationships reinforce our
              commitment to providing professional services.
            </p>
          </div>
        </div>
      </motion.section>

      <section
        aria-label="Client sectors"
        className="bg-[#FBFDFB] pb-10 sm:pb-12"
      >
        <PartnerShowcase />
      </section>

      {/* Closing statement */}
      <section className="relative isolate overflow-hidden bg-[#004B37] px-5 py-8 text-white sm:px-8 sm:py-10 lg:px-12">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-24 w-full"
          viewBox="0 0 1440 150"
          preserveAspectRatio="none"
        >
          <path
            d="M0 52C190 4 330 8 540 54s360 76 555 36 260-56 345-30v90H0Z"
            fill="#087653"
            opacity="0.5"
          />
          <path
            d="M0 88c180-48 350-33 550 10s370 58 560 22 250-48 330-25v55H0Z"
            fill="#0B805D"
            opacity="0.65"
          />
        </svg>

        <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-4 sm:gap-5 lg:flex-row lg:items-center lg:gap-6">
          <h2 className="border-l border-[#A5CCB6] py-1 pl-4 font-serif text-xl font-bold leading-tight text-[#F4FBF6] sm:text-2xl lg:w-[52%]">
            Different Industries. Different Needs. A Shared Commitment to
            Development.
          </h2>

          <p className="text-xs leading-5 text-[#E1F0E7] sm:text-sm sm:leading-6 lg:flex-1 lg:border-l lg:border-[#73A995] lg:py-2 lg:pl-5">
            We value the relationships we have established with organisations
            across different sectors.
          </p>
        </div>
      </section>
    </div>
  );
}