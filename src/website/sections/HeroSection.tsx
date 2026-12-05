import { Link } from "react-router-dom";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { routes } from "@/config/routes.config";

const HERO_BG_SRC = "/summitHero.png";

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["-2%", "2%"]);
  const currentHour = new Date().getHours();

  const greeting =
    currentHour < 12
      ? "Good Morning"
      : currentHour < 17
        ? "Good Afternoon"
        : "Good Evening";

  return (
    <section ref={sectionRef} className="relative isolate flex min-h-[calc(100svh-89px)] items-center justify-center overflow-hidden bg-[#292D2B]">
      <motion.img
        src={HERO_BG_SRC}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 -z-10 h-full w-full object-cover object-center"
        style={prefersReducedMotion ? undefined : { y: backgroundY }}
        animate={prefersReducedMotion ? { scale: 1 } : { scale: [1, 1.04] }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 24, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }
        }
      />

      <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-10 sm:py-12 lg:px-16 lg:py-14">
        <div className="mx-auto w-full max-w-5xl rounded-2xl border border-white/20 bg-[#151A17]/55 p-7 shadow-2xl backdrop-blur-sm sm:p-10 lg:p-12">

          {/* Time-based greeting */}
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.16em] text-[#A5CE39] sm:text-base">
            {greeting}
          </p>

          {/* Main heading */}
          <h1 className="page-title font-serif font-light text-white">
            At Summit Lab we build skills, strengthen organisations and{" "}
            <span className="text-[#A5CE39]">inspire excellence.</span>
          </h1>

          {/* Supporting description */}
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
            We help organisations develop the people, capabilities and systems
            they need to perform better and achieve lasting results.
          </p>

          {/* Call-to-action buttons */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              to={routes.services}
              className="inline-flex items-center justify-center rounded-lg border border-white/60 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:border-[#A5CE39] hover:text-[#A5CE39]"
            >
              Explore our services
            </Link>
            <Link
              to={routes.gallery}
              className="inline-flex items-center justify-center px-2 py-3.5 text-sm font-semibold text-white/90 transition-colors hover:text-[#A5CE39]"
            >
              Explore Our Work
            </Link>
          </div>

          {/* Service links */}
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/30 pt-6 text-xs font-semibold uppercase tracking-[0.16em] text-white/90 sm:text-sm">
            <Link
              to={routes.trainings}
              className="hover:text-[#A5CE39]"
            >
              Training
            </Link>

            <span className="text-[#A5CE39]">·</span>

            <Link
              to={routes.consultancy}
              className="hover:text-[#A5CE39]"
            >
              Consultancy
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}
