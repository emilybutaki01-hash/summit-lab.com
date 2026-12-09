import { motion } from "motion/react"
import { useSectionParallax } from "@/shared/hooks/use-section-parallax"

const trainingItems = [
  "Chinese Culture & Work Ethics",
  "English & Swahili Language",
  "Occupational Safety & Health",
  "Trade Training: Masons, carpenters, plumbers, steel fixers, welders, etc.",
]

const otherServicesItems = [
  "Chinese Translation (Spoken & Written)",
  "Business Surveys",
  "Product Activation",
  "Energy Audits",
  "Human Resource Services (Audit, Training & Recruitment)",
  "Staff Management",
  "NEMA Environmental Impact Assessment Audits",
]

const sectionEase = [0.22, 1, 0.36, 1] as const

export function ServicesSection({ standalone = false }: { standalone?: boolean }) {
  const { ref, style } = useSectionParallax<HTMLElement>(14)
  void standalone

  return (
    <section
      ref={ref}
      id="services"
      aria-labelledby="services-heading"
      className="scroll-mt-24 overflow-hidden bg-[#F7F8F6]"
    >
      <motion.div
        style={style}
        className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: sectionEase }}
          className="flex items-center gap-5"
        >
          <h2
            id="services-heading"
            className="font-sans text-3xl font-light uppercase tracking-[0.12em] text-[#183B2B] sm:text-5xl"
          >
            Services
          </h2>

          <motion.span
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, delay: 0.1, ease: sectionEase }}
            className="h-px flex-1 origin-left bg-gradient-to-r from-[#168447] via-[#A5CE39] to-[#168447]/25"
          />
        </motion.div>

        <div className="mt-6 border-t border-[#DDE2DD] pt-6">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: 0.08, ease: sectionEase }}
            className="max-w-3xl text-base leading-7 text-[#2F473A] sm:text-lg sm:leading-8"
          >
            Summit Lab Training &amp; Consultancy provides professional training and consultancy
            services designed to strengthen individual capabilities and support organisational
            needs. Our services include:
          </motion.p>

          <div className="mt-7 grid gap-5 lg:grid-cols-2">
            <motion.article
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.12, ease: sectionEase }}
              className="group relative border border-[#DDE2DD] border-t-4 border-t-[#168447] bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#168447]/40 hover:shadow-md sm:p-7"
            >
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-[#A5CE39] transition-transform duration-500 ease-out group-hover:scale-x-100" />

              <h3 className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-[#168447] transition-colors duration-300 group-hover:text-[#183B2B]">
                Our Training Includes:
              </h3>

              <ul className="mt-4 divide-y divide-[#E7ECE7] text-sm leading-6 text-[#52665A] sm:text-base">
                {trainingItems.map((item, idx) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: 0.18 + idx * 0.06, ease: sectionEase }}
                    className={`group/item flex items-center gap-3 transition-all duration-300 ease-out hover:translate-x-1.5 hover:text-[#183B2B] ${idx === 0 ? "pb-2.5" : idx === trainingItems.length - 1 ? "pt-2.5" : "py-2.5"}`}
                  >
                    <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#168447] transition-all duration-300 group-hover/item:scale-125 group-hover/item:bg-[#A5CE39]" />
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.article>

            <motion.article
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.2, ease: sectionEase }}
              className="group relative border border-[#DDE2DD] border-t-4 border-t-[#A5CE39] bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#A5CE39]/60 hover:shadow-md sm:p-7"
            >
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-[#168447] transition-transform duration-500 ease-out group-hover:scale-x-100" />

              <h3 className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-[#168447] transition-colors duration-300 group-hover:text-[#183B2B]">
                Other Services Include:
              </h3>

              <ul className="mt-4 divide-y divide-[#E7ECE7] text-sm leading-6 text-[#52665A] sm:text-base">
                {otherServicesItems.map((item, idx) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: 0.22 + idx * 0.05, ease: sectionEase }}
                    className={`group/item flex items-center gap-3 transition-all duration-300 ease-out hover:translate-x-1.5 hover:text-[#183B2B] ${idx === 0 ? "pb-2.5" : idx === otherServicesItems.length - 1 ? "pt-2.5" : "py-2.5"}`}
                  >
                    <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#A5CE39] transition-all duration-300 group-hover/item:scale-125 group-hover/item:bg-[#168447]" />
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.article>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
