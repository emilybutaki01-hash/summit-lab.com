import { useEffect, useState } from "react"
import { ArrowLeft } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { Link, useParams } from "react-router-dom"

import { consultingService } from "@/features/consulting/api/consulting-service"
import type { ConsultingCategory, ConsultingService } from "@/features/consulting/types"
import { routes } from "@/config/routes.config"
import TrainingInquiry from "@/website/sections/trainings/TrainingInquiry"

const consultancyUnavailableMessage =
  "Consultancy information is currently unavailable. Please check back shortly."

const toTitleCase = (value: string) =>
  value.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, prefix, character) => `${prefix}${character.toUpperCase()}`)

const consultancyEase = [0.22, 1, 0.36, 1] as const

interface ConsultancyPageProps {
  embedded?: boolean
}

export default function ConsultancyPage({ embedded = false }: ConsultancyPageProps) {
  const { slug } = useParams()
  const [categories, setCategories] = useState<ConsultingCategory[]>([])
  const [services, setServices] = useState<ConsultingService[]>([])
  const [detail, setDetail] = useState<ConsultingService | null>(null)
  const [categoryId, setCategoryId] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    setLoading(true)
    setError("")
    Promise.all([
      consultingService.listPublicCategories(),
      slug
        ? consultingService.getPublicService(slug)
        : consultingService.listPublicServices({ page: 0, size: 12, categoryId: categoryId || undefined }),
    ])
      .then(([categoryData, serviceData]) => {
        if (!active) return
        setCategories(categoryData)
        if (slug) setDetail(serviceData as ConsultingService)
        else setServices((serviceData as { content: ConsultingService[] }).content)
      })
      .catch((cause) => {
        console.error("Unable to load consultancy services.", cause)
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load consultancy services.")
      })
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [slug, categoryId])

  if (slug && !embedded) {
    return (
      <main className="min-h-screen bg-white">
        <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
          <Link to={routes.consultancy} className="inline-flex items-center gap-2 text-sm font-semibold text-[#168447]">
            <ArrowLeft className="size-4" /> Back to consultancy
          </Link>
          {loading ? <p className="mt-10 text-gray-500">Loading service...</p> : detail ? (
            <div className="mt-8">
              <article>
                {detail.categoryName && <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#168447]">{detail.categoryName}</p>}
                <h1 className="page-title mt-3 font-sans font-light uppercase text-[#292D2B]">{detail.title}</h1>
                {detail.summary && <p className="mt-5 text-xl leading-8 text-[#667067]">{detail.summary}</p>}
                {detail.description && <p className="mt-8 whitespace-pre-line leading-7 text-[#454D48]">{detail.description}</p>}
                {detail.objectives && <section className="mt-8"><h2 className="text-xl font-bold">Objectives</h2><p className="mt-3 leading-7 text-[#454D48]">{detail.objectives}</p></section>}
                {detail.scope && <section className="mt-8"><h2 className="text-xl font-bold">Scope</h2><p className="mt-3 leading-7 text-[#454D48]">{detail.scope}</p></section>}
                {detail.requirements && <section className="mt-8"><h2 className="text-xl font-bold">Requirements</h2><p className="mt-3 leading-7 text-[#454D48]">{detail.requirements}</p></section>}
              </article>
              <Link to={routes.contact} className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#168447] px-5 py-3 text-sm font-semibold text-white hover:bg-[#126C39]">
                Make an enquiry
              </Link>
            </div>
          ) : <p className="mt-10 text-red-600">{error || "Service not found."}</p>}
        </section>
      </main>
    )
  }

  const consultancyContent = (
    <>
      <ConsultancyIntro />

      {!embedded && <section
        aria-labelledby="published-services-title"
        className="border-t border-[#DDE2DD] bg-white"
      >
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
          <div className="border-l-4 border-[#168447] pl-4 sm:pl-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#168447]">
              Published consultancy content
            </p>
            <h2
              id="published-services-title"
              className="parallax-heading-2 mt-2 max-w-3xl text-[#183B2B]"
            >
              How We Can Support Your Organisation
            </h2>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-4 border-b border-[#DDE2DD] pb-4 sm:flex-row sm:items-end">
            <div role="group" aria-label="Filter published services by category" className="flex flex-wrap gap-x-4 gap-y-2">
              {categories.map((category) => (
                <button aria-pressed={categoryId === category.id} key={category.id} onClick={() => setCategoryId(category.id)} className={`border-b-2 pb-1 text-sm font-semibold ${categoryId === category.id ? "border-[#168447] text-[#183B2B]" : "border-transparent text-[#52665A] hover:text-[#183B2B]"}`}>{category.name}</button>
              ))}
            </div>
          </div>
          {error && <p role="alert" className="parallax-copy mt-6 rounded-lg border border-[#DDE8DD] bg-[#F7F9F6] px-4 py-3 text-[#52665A]">{consultancyUnavailableMessage}</p>}
          {loading ? <p className="parallax-copy mt-8 text-gray-500">Loading services...</p> : (
            <ul className="mt-7 grid gap-4 md:grid-cols-2">
              {services.map((service) => (
                <li key={service.id} className="flex flex-col rounded-xl border border-[#DDE8DD] bg-[#F7F9F6] p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
                  <div>
                    {service.categoryName && <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#52765D]">{service.categoryName}</p>}
                    <h3 className="parallax-heading-3 mt-1 text-[#183B2B]">{toTitleCase(service.title)}</h3>
                    <p className="parallax-copy mt-3 max-w-2xl text-[#52665A]">{service.summary || service.description}</p>
                  </div>
                  <Link to={routes.consultancyServiceFor(service.slug)} className="mt-5 w-fit text-sm font-semibold text-[#168447] hover:underline">
                    View service
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {!loading && !error && services.length === 0 && <p className="mt-8 border-y border-[#C9D9CA] py-8 text-center text-sm text-[#52665A]">No published consultancy services are available.</p>}
        </div>
      </section>}

      <TrainingInquiry label="Inquire About Consultancy" />
    </>
  )

  return embedded ? (
    <div id="home-consultancy" className="scroll-mt-24">
      {consultancyContent}
    </div>
  ) : (
    <main className="min-h-screen bg-white">{consultancyContent}</main>
  )
}

function ConsultancyIntro() {
  const prefersReducedMotion = useReducedMotion() ?? false
  const animate = !prefersReducedMotion

  return (
    <section
      id="consultancy-business-support"
      aria-labelledby="consultancy-title"
      className="relative isolate scroll-mt-24 overflow-hidden bg-[linear-gradient(110deg,#F3F7F3_0%,#E4EEE7_100%)] text-[#004B37]"
    >
      <div className="mx-auto grid max-w-[1200px] gap-6 px-5 py-10 sm:px-8 sm:py-12 lg:min-h-[350px] lg:grid-cols-[48fr_52fr] lg:items-stretch lg:gap-[35px] lg:px-0 lg:py-0">
        <motion.div
          initial={animate ? { opacity: 0, y: 24 } : false}
          animate={animate ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: animate ? 0.65 : 0, ease: consultancyEase }}
          className="order-1 flex max-w-[550px] flex-col justify-center lg:py-12"
        >
          <div className="flex min-w-0 items-center gap-3">
            <p className="shrink-0 whitespace-nowrap text-[13px] font-bold leading-tight tracking-[0.04em] text-[#004B37] sm:text-[20px] sm:tracking-[0.06em] lg:text-[28px]">
              Consultancy &amp; Business Support
            </p>
            <span aria-hidden="true" className="h-px min-w-0 flex-1 bg-[#A5CE39]" />
          </div>

          <h1
            id="consultancy-title"
            className="parallax-heading-2 mt-5 text-[30px] leading-[1.12] text-[#004B37] sm:text-[38px] lg:text-[46px]"
          >
            Our Consultancy Services
          </h1>

          <div className="parallax-copy mt-5 max-w-[500px] space-y-3 text-base leading-7 text-[#26463B] sm:text-lg sm:leading-8">
            <p>
              Every organisation faces unique challenges that require informed decisions, practical solutions and the right professional support.
            </p>
            <p>
              At Summit Lab, we work alongside organisations to understand their needs, address operational challenges and identify opportunities for improvement.
            </p>
            <p>
              Whether strengthening workforce practices, evaluating business performance, conducting specialised assessments or supporting research initiatives, we bring a practical, solutions-oriented approach focused on helping organisations operate more effectively and achieve meaningful results.
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={animate ? { clipPath: "inset(0 0 0 100%)" } : false}
          animate={animate ? { clipPath: "inset(0 0 0 0%)" } : false}
          transition={{ duration: animate ? 0.8 : 0, delay: 0.1, ease: consultancyEase }}
          className="order-2 aspect-[4/3] overflow-hidden lg:aspect-auto lg:min-h-[360px] lg:[mask-image:linear-gradient(to_right,transparent_0,#000_18%)]"
        >
          <img
            src="/consultancy-office.jpg"
            alt="Professional consultancy workspace"
            className="h-full w-full object-cover object-center"
          />
        </motion.div>
      </div>

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-8 w-full sm:h-10"
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
      >
        <path d="M0 32C400 0 1040 0 1440 32V40H0Z" fill="#FFFFFF" />
      </svg>
    </section>
  )
}

