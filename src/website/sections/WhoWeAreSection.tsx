import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { routes } from "@/config/routes.config";

export function WhoWeAreSection() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <section
      id="who-we-are"
      aria-labelledby="who-we-are-title"
      className="relative overflow-hidden bg-[#EEF6F2] text-[#1D2B25] dark:bg-background dark:text-foreground"
    >
      <div className="mx-auto max-w-[1600px] px-[4.5%] py-16 sm:py-20 lg:py-[4.25rem]">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <h2
            id="who-we-are-title"
            className="font-sans text-[clamp(2.5rem,5vw,4.25rem)] font-medium uppercase leading-none tracking-[-0.045em] text-[#004B37] dark:text-foreground"
          >
            WHO WE <span className="text-[#168447] dark:text-foreground">ARE</span>
          </h2>

          <p className="mt-16 max-w-[1450px] text-[clamp(1.05rem,1.75vw,1.55rem)] leading-[1.7] text-[#27352F] dark:text-foreground sm:mt-20">
            A training and consultancy firm dedicated to helping individuals, teams and organisations achieve maximum effectiveness. We provide tailored learning and professional support to organisations of all sizes, from small businesses to government institutions, helping them address challenges, strengthen capabilities and achieve lasting results.
          </p>

          <p className="mt-5 max-w-[900px] text-base font-medium leading-7 text-[#004B37] dark:text-foreground sm:text-lg">
            Registered with the National Industrial Training Authority (NITA), Licence No. 1013.
          </p>

          <Link
            to={`${routes.home}#services-title`}
            state={{ scrollBehavior: "smooth" }}
            className="mt-9 inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#168447] px-7 py-3 text-sm font-bold uppercase tracking-[0.12em] text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#004B37] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5CE39] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EEF6F2] dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90 dark:focus-visible:ring-offset-background"
          >
            LEARN MORE
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
