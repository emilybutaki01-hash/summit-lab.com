import { useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/shared/components/ui/button"
import { routes } from "@/config/routes.config"
import { consultancyMarketingServices } from "../consultancy-marketing-content"
import type { ConsultingService } from "../types"

interface ConsultancyMarketingSectionProps {
  showEngagement?: boolean
}

export function ConsultancyMarketingSection({
  showEngagement = true,
}: ConsultancyMarketingSectionProps) {
  const [selectedServiceIndex, setSelectedServiceIndex] = useState(0)
  const displayServices = consultancyMarketingServices.map((service) => ({ ...service, key: service.title }))
  const activeServiceIndex = Math.min(selectedServiceIndex, Math.max(displayServices.length - 1, 0))
  const selectedService = displayServices[activeServiceIndex]

  return (
    <section
      aria-labelledby="consultancy-title"
      className="bg-[#F1F7F0]"
    >
      <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
          <div className="flex flex-col justify-center px-5 py-8 sm:px-8 sm:py-10 lg:px-14 lg:py-12">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#183B2B]">
              Consultancy &amp; Business Support
            </p>
            <h1
              id="consultancy-title"
              className="mt-3 max-w-2xl font-serif text-4xl font-semibold leading-[1.04] tracking-tight text-[#183B2B] sm:text-5xl"
            >
              Professional Support for Better Organisational Decisions
            </h1>
            <div className="mt-4 max-w-2xl space-y-2 text-sm leading-6 text-[#263B31] sm:text-[15px] sm:leading-[1.55]">
              <p>
                Organisations face people, operational and business challenges
                that require informed decisions and practical solutions. Summit
                Lab provides support across human resources, business research,
                environmental assessment and specialised professional services.
              </p>
              <p>
                Each assignment begins by understanding an organisation&apos;s
                requirements, objectives and operating context to establish the
                appropriate scope of support.
              </p>
            </div>
          </div>
          <div className="relative aspect-[1.91/1] min-h-60 w-full overflow-hidden sm:min-h-72 lg:aspect-auto lg:min-h-[24rem]">
            <img
              src="/consultancy-office.jpg"
              alt="Bright office desk with a laptop, plant, notebook and pen"
              className="absolute inset-0 size-full object-cover"
            />
          </div>
      </div>

      <div className="border-t border-[#C9D9CA]">
        <div className="mx-auto max-w-7xl px-5 py-5 sm:px-8 sm:py-6 lg:py-7">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#183B2B]">
            Our Consultancy Services
          </p>
          <div className="mt-2 grid gap-5 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-7">
              <div>
                <h2 className="max-w-lg font-serif text-2xl font-semibold leading-tight text-[#183B2B] sm:text-[1.75rem]">
                  Practical professional support for organisational requirements,
                  research and specialised assessments.
                </h2>
                <nav aria-label="Consultancy services" className="mt-3">
                  <ul className="border-t border-[#C9D9CA]">
                    {displayServices.map((service, index) => {
                      const selected = index === activeServiceIndex
                      return (
                        <li key={service.key} className="border-b border-[#C9D9CA]">
                          <button
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setSelectedServiceIndex(index)}
                            className={`min-h-9 w-full border-l-[3px] px-3 py-1.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                              selected
                                ? "border-l-[#064E3B] bg-[#D8E9D8] font-semibold text-[#183B2B]"
                                : "border-l-transparent font-medium text-[#263B31] hover:bg-[#E9F1E8]"
                            }`}
                          >
                            {service.title}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </nav>
              </div>

              {selectedService && (
                <article
                  aria-live="polite"
                  className="min-h-52 border-t border-[#C9D9CA] pt-4 sm:pt-5 lg:min-h-0 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0"
                >
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#168447]">
                    Service Overview
                  </p>
                  <h3 className="mt-2 font-serif text-3xl font-semibold leading-tight tracking-tight text-[#183B2B] sm:text-4xl">
                    {selectedService.title}
                  </h3>
                  <div aria-hidden="true" className="mt-3 h-[3px] w-12 bg-[#168447]" />
                  <p className="mt-4 max-w-2xl text-sm leading-6 text-[#263B31] sm:text-base sm:leading-7">
                    {selectedService.description}
                  </p>
                </article>
              )}
          </div>
        </div>
      </div>

      {showEngagement && <ConsultancyEngagementSection />}
    </section>
  )
}

export function ConsultancyEngagementSection() {
  return (
    <section
      aria-labelledby="consultancy-engagement-title"
      className="bg-[#064E3B] text-[#F1F7F0]"
    >
      <div className="mx-auto grid max-w-7xl gap-4 px-5 py-5 sm:px-8 sm:py-6 md:grid-cols-[minmax(0,1.12fr)_minmax(0,0.95fr)_auto] md:items-center md:gap-6 lg:px-12">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#C2D8C8]">
            Consultancy Engagement
          </p>
          <h2
            id="consultancy-engagement-title"
            className="section-title mt-1 font-serif text-[#F1F7F0]"
          >
            Let&apos;s Discuss Your Organisation&apos;s Needs
          </h2>
        </div>
        <div className="text-sm leading-5 text-[#E3EEE6] md:border-l md:border-[#A4C0AE]/60 md:pl-5">
          <p>
            Whether you require human resource support, business research,
            recruitment assistance or a specialised assessment, we begin by
            understanding your requirements.
          </p>
          <p className="mt-2">
            Our team can help establish the appropriate scope of professional
            support for your assignment.
          </p>
        </div>
        <div className="md:pl-1">
          <Link
            to={routes.contact}
            className="inline-flex min-h-10 w-full items-center justify-center whitespace-nowrap rounded-lg bg-[#F1F7F0] px-4 py-2 text-sm font-medium text-[#183B2B] hover:bg-white md:w-auto"
          >
            Make an enquiry
          </Link>
        </div>
      </div>
    </section>
  )
}
