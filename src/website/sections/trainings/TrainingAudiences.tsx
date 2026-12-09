import { motion, useReducedMotion, type Variants } from "motion/react";
import { useSectionParallax } from "@/shared/hooks/use-section-parallax";

const ease = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

const audiences = [
  {
    title: "Employees",
    description:
      "Building technical competence, effective workplace communication, service delivery and the practical capabilities needed to perform responsibilities confidently and efficiently.",
  },
  {
    title: "Supervisors & Managers",
    description:
      "Strengthening leadership, team coordination, performance management and workplace decision-making to help teams achieve their objectives.",
  },
  {
    title: "Executives",
    description:
      "Developing strategic leadership, institutional oversight and organisational management capabilities to support long-term business and institutional objectives.",
  },
  {
    title: "Individuals",
    description:
      "Supporting personal and career development through practical skills training, language proficiency and opportunities to expand professional capabilities.",
  },
];

export default function TrainingAudiences() {
  const { ref } = useSectionParallax<HTMLElement>(18);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const animate = !prefersReducedMotion;
  const revealProps = animate
    ? {
        initial: "hidden",
        whileInView: "show",
        viewport: { once: true, amount: 0.3 },
      }
    : { initial: false as const };

  return (
    <section
      ref={ref}
      id="training-audiences"
      className="relative overflow-hidden bg-[#F7F9F6] py-12 text-[#082F2A] sm:py-16 lg:py-20"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-28 size-72 rounded-full bg-[#A5CE39]/15 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-28 size-80 rounded-full bg-[#168447]/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        <motion.div variants={container} {...revealProps}>
          <motion.div variants={item} className="flex items-center gap-4">
            <p className="text-[11px] font-bold tracking-[0.18em] text-[#168447]">
              WHO WE SERVE
            </p>
            <span aria-hidden="true" className="h-px max-w-24 flex-1 bg-[#A5CE39]" />
          </motion.div>
          <motion.h2
            variants={item}
            className="parallax-heading-2 mt-3 max-w-3xl text-[#004B37]"
          >
            PROFESSIONAL GROWTH AT EVERY LEVEL
          </motion.h2>
          <motion.h3
            variants={item}
            className="mt-5 max-w-2xl text-xl font-semibold text-[#004B37] sm:text-2xl"
          >
            Training for Every Stage of Professional Growth
          </motion.h3>
          <motion.p variants={item} className="parallax-copy mt-3 max-w-2xl text-[#405A4E]">
            Professional responsibilities differ across careers and organisations. Our learning opportunities address these differences by supporting people at various levels of experience, responsibility and professional development.
          </motion.p>

          <motion.div
            variants={container}
            className="mt-8 rounded-2xl bg-[#A5CE39] px-5 py-2 text-[#004B37] sm:px-8"
          >
            {audiences.map((audience) => (
              <motion.article
                key={audience.title}
                variants={item}
                className="border-b border-[#004B37]/20 py-5 last:border-b-0 sm:py-6"
              >
                <h3 className="parallax-heading-3 text-[#004B37]">
                  {audience.title}
                </h3>
                <p className="parallax-copy mt-2 max-w-4xl text-[#183B2B]">
                  {audience.description}
                </p>
              </motion.article>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
