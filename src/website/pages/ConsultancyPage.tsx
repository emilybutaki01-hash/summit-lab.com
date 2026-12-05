import { useEffect, useState } from "react"
import { ArrowLeft } from "lucide-react"
import { Link, useParams } from "react-router-dom"

import { consultingService } from "@/features/consulting/api/consulting-service"
import type { ConsultingCategory, ConsultingService } from "@/features/consulting/types"
import {
  ConsultancyEngagementSection,
  ConsultancyMarketingSection,
} from "@/features/consulting/components/ConsultancyMarketingSection"
import { routes } from "@/config/routes.config"

export default function ConsultancyPage() {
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
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load consultancy services.")
      })
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [slug, categoryId])

  if (slug) {
    return (
      <main className="min-h-screen bg-white">
        <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <Link to={routes.consultancy} className="inline-flex items-center gap-2 text-sm font-semibold text-[#168447]">
            <ArrowLeft className="size-4" /> Back to consultancy
          </Link>
          {loading ? <p className="mt-10 text-gray-500">Loading service...</p> : detail ? (
            <div className="mt-8">
              <article>
                {detail.categoryName && <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#168447]">{detail.categoryName}</p>}
                <h1 className="page-title mt-3 text-[#292D2B]">{detail.title}</h1>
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

  return (
    <main className="min-h-screen bg-[#F1F7F0]">
      <ConsultancyMarketingSection showEngagement={false} />
      <section
        aria-labelledby="published-services-title"
        className="border-t border-[#C9D9CA]"
      >
        <div className="mx-auto max-w-7xl px-5 py-7 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#168447]">Service catalogue</p>
              <h2 id="published-services-title" className="section-title mt-1 font-serif text-[#183B2B]">Published consultancy services</h2>
            </div>
            <div role="group" aria-label="Filter published services by category" className="flex flex-wrap gap-x-4 gap-y-2">
              <button aria-pressed={!categoryId} onClick={() => setCategoryId("")} className={`border-b-2 pb-1 text-sm font-semibold ${!categoryId ? "border-[#168447] text-[#183B2B]" : "border-transparent text-[#52665A] hover:text-[#183B2B]"}`}>All services</button>
              {categories.map((category) => (
                <button aria-pressed={categoryId === category.id} key={category.id} onClick={() => setCategoryId(category.id)} className={`border-b-2 pb-1 text-sm font-semibold ${categoryId === category.id ? "border-[#168447] text-[#183B2B]" : "border-transparent text-[#52665A] hover:text-[#183B2B]"}`}>{category.name}</button>
              ))}
            </div>
          </div>
          {error && <p role="alert" className="mt-6 text-sm text-red-600">{error}</p>}
          {loading ? <p className="mt-8 text-gray-500">Loading services...</p> : (
            <ul className="mt-5 divide-y divide-[#C9D9CA] border-y border-[#C9D9CA]">
              {services.map((service) => (
                <li key={service.id} className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <div>
                    {service.categoryName && <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#52765D]">{service.categoryName}</p>}
                    <h3 className="mt-1 font-serif text-lg font-semibold text-[#183B2B]">{service.title}</h3>
                    <p className="mt-1 max-w-3xl text-sm leading-6 text-[#52665A]">{service.summary || service.description}</p>
                  </div>
                  <Link to={routes.consultancyServiceFor(service.slug)} className="w-fit text-sm font-semibold text-[#168447] hover:underline">
                    View service
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {!loading && !error && services.length === 0 && <p className="mt-8 border-y border-[#C9D9CA] py-8 text-center text-sm text-[#52665A]">No published consultancy services are available.</p>}
        </div>
      </section>
      <ConsultancyEngagementSection />
    </main>
  )
}

