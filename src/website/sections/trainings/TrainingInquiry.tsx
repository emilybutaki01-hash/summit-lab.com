import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { routes } from "@/config/routes.config";

export default function TrainingInquiry({
  label = "Inquire About Training",
}: {
  label?: string;
}) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={
        prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
      }
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.65, ease }}
      className="relative isolate overflow-hidden bg-[#004B37] px-5 pb-4 pt-3 text-white sm:px-8 sm:pb-5 sm:pt-4 lg:px-12 lg:pb-6 lg:pt-5"
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-12 w-full sm:h-16"
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
      >
        <path d="M0 0H1440V18C1080 64 360 64 0 18Z" fill="#F3F7F3" />
      </svg>

      <div className="relative z-10 mx-auto flex max-w-[1200px] justify-center">
        <Link
          to={routes.contact}
          className="inline-flex min-h-11 shrink-0 items-center justify-center self-start rounded-md bg-[#A5CE39] px-5 py-2.5 text-sm font-semibold text-[#004B37] transition-colors hover:bg-[#B7DA5A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:self-center"
        >
          {label}
        </Link>
      </div>
    </motion.section>
  );
}
