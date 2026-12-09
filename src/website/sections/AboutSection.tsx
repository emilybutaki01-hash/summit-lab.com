import { type ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"
import { Link } from "react-router-dom"
import { routes } from "@/config/routes.config"
import { useSectionParallax } from "@/shared/hooks/use-section-parallax"

const ease = [0.22, 1, 0.36, 1] as const

const trainingItems = [
  "Chinese Culture & Work Ethics",
  "English & Swahili Language Training",
  "Occupational Safety & Health",
  "Technical and Trade Training, including Masonry, Carpentry, Plumbing, Steel Fixing and Welding",
]

const otherServicesItems = [
  "Chinese Translation – Spoken and Written",
  "Business Surveys",
  "Product Activation",
  "Energy Audits",
  "Human Resource Audits, Training and Recruitment",
  "Staff Management",
  "NEMA Environmental Impact Assessment Audits",
]

function ServiceRow({
  children,
  index,
  variant = "forest",
}: {
  children: ReactNode
  index: number
  variant?: "forest" | "lime"
}) {
  const prefersReducedMotion = useReducedMotion() ?? false
  const isLime = variant === "lime"
  const surfaceClass = isLime
    ? "border-[#DCE5DC] bg-[#F7F9F6] text-[#183B2B] hover:border-[#168447] hover:bg-[#A5CE39]"
    : "border-white/15 bg-white text-[#183B2B] hover:border-[#A5CE39] hover:bg-[#A5CE39]"
  const accentClass = isLime ? "bg-[#183B2B]" : "bg-[#168447]"

  return (
    <motion.li
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.35, delay: index * 0.04, ease }}
      className={`group relative overflow-hidden rounded-lg border px-4 py-3 text-sm font-medium leading-snug transition-all duration-200 hover:text-[#183B2B] sm:text-[15px] ${surfaceClass}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1 origin-bottom scale-y-0 transition-transform duration-200 group-hover:scale-y-100 ${accentClass}`}
      />
      <span className="relative z-10 block transition-transform duration-200 group-hover:translate-x-1">
        {children}
      </span>
    </motion.li>
  )
}

export function AboutSection({ standalone = false }: { standalone?: boolean }) {
  const { ref, style } = useSectionParallax<HTMLElement>(14)
  void standalone

  return (
    <section
      ref={ref}
      id="about"
      aria-labelledby="services-title"
      className="relative scroll-mt-24 overflow-hidden bg-[#F7F9F6] text-[#183B2B]"
    >
      <motion.div style={style} className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease }}
          className="mb-3 flex items-center gap-4 border-b border-[#DCE5DC] pb-2.5"
        >
          <h2 id="services-title" className="parallax-heading-2">
            Our Services
          </h2>
          <motion.span
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease }}
            className="h-0.5 flex-1 origin-left bg-[#168447]"
          />
        </motion.div>

        <div className="mb-8 max-w-4xl">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#168447]">
            What We Do
          </p>
          <h3 className="parallax-heading-2 mt-3 text-[#183B2B]">
            Professional Services. Practical Solutions. Lasting Value.
          </h3>
          <p className="parallax-copy mt-4 text-[#274234]">
            Organisations need capable people, effective management and access to relevant professional expertise to achieve their objectives.
          </p>
          <p className="parallax-copy mt-3 text-[#274234]">
            At Summit Lab Training &amp; Consultancy, we provide professional training and specialised consultancy services that respond to individual, workforce and organisational needs.
          </p>
          <p className="parallax-copy mt-3 text-[#274234]">
            Our work is centred on two complementary areas:
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.05, ease }}
            className="group/card relative overflow-hidden rounded-xl border border-[#DCE5DC] border-t-4 border-t-[#168447] bg-white p-4 text-[#183B2B] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#168447]/50 hover:shadow-md sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between border-b border-[#E7EDE7] pb-3">
              <h3 className="parallax-heading-3 uppercase text-[#168447]">
                Professional Training &amp; Development
              </h3>
              <span aria-hidden="true" className="h-2 w-5 rounded-full bg-[#168447] transition-all duration-300 group-hover/card:w-8 group-hover/card:bg-[#A5CE39]" />
            </div>
            <p className="parallax-copy mt-3 text-[#274234]">
              We provide learning opportunities designed to strengthen professional knowledge, workplace competence and practical skills.
            </p>
            <ul className="space-y-1.5">
              {trainingItems.map((item, index) => (
                <div key={item}>
                  <ServiceRow index={index} variant="lime">
                    {item}
                  </ServiceRow>
                </div>
              ))}
            </ul>
          </motion.article>

          <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.1, ease }}
            className="group/card relative overflow-hidden rounded-xl border border-[#DCE5DC] border-t-4 border-t-[#168447] bg-white p-4 text-[#183B2B] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#168447]/50 hover:shadow-md sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between border-b border-[#E7EDE7] pb-3">
              <h3 className="parallax-heading-3 uppercase text-[#168447]">
                Consultancy &amp; Specialised Services
              </h3>
              <span aria-hidden="true" className="h-2 w-5 rounded-full bg-[#168447] transition-all duration-300 group-hover/card:w-8 group-hover/card:bg-[#A5CE39]" />
            </div>
            <p className="parallax-copy mt-3 text-[#274234]">
              We offer specialised professional support to organisations seeking to assess their operations, address specific challenges and identify opportunities for improvement.
            </p>
            <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {otherServicesItems.map((item, index) => (
                <div key={item} className={index === otherServicesItems.length - 1 ? "sm:col-span-2" : ""}>
                  <ServiceRow index={index} variant="lime">
                    {item}
                  </ServiceRow>
                </div>
              ))}
            </ul>
          </motion.article>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to={routes.trainings}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#168447] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F6C39] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168447]"
          >
            Explore Our Training
          </Link>
          <Link
            to={routes.consultancy}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#168447] px-5 py-2.5 text-sm font-semibold text-[#168447] transition-colors hover:bg-[#EAF4EC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168447]"
          >
            Explore Our Consultancy
          </Link>
        </div>

      </motion.div>

    </section>
  )
}
