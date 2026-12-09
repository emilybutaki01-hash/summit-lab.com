import { useEffect, useState } from "react"
import { ArrowRight, ClipboardList, LineChart } from "lucide-react"
import { Link } from "react-router-dom"
import { isApiError } from "@/services/api/errors"
import { Badge } from "@/shared/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { surveyService } from "@/features/surveys/api/survey-service"
import type { SurveySummary } from "@/features/surveys/types"

type OpenPublicSurveySummary = SurveySummary & { publicParticipationUrl: string }

export function isOpenPublicSurvey(survey: SurveySummary): survey is OpenPublicSurveySummary {
  return survey.status === "PUBLISHED" && Boolean(
    survey.slug || survey.shareToken || survey.publicParticipationUrl,
  )
}

function publicSurveyPath(survey: SurveySummary): string {
  if (survey.publicParticipationUrl) return survey.publicParticipationUrl
  if (survey.slug) return `/public/surveys/${encodeURIComponent(survey.slug)}`
  return `/public/surveys/share/${encodeURIComponent(survey.shareToken!)}`
}

function humanize(value: string) {
  return value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function PublicSurveyCatalogPage() {
  const [surveys, setSurveys] = useState<OpenPublicSurveySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    surveyService.publicList()
      .then(({ data }) => {
        if (!data || !Array.isArray(data.content)) throw new Error("The public survey response was invalid.")
        if (active) setSurveys(data.content
          .filter(isOpenPublicSurvey)
          .map((survey) => ({
            ...survey,
            publicParticipationUrl: publicSurveyPath(survey),
          })))
      })
      .catch((cause: unknown) => {
        if (active) setError(isApiError(cause) ? cause.message : "Public surveys could not be loaded.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <main>
      <section className="border-b border-[#DDE2DD] bg-[#F7F8F6]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#168447]">Summit Lab Research</p>
            <h1 className="page-title mt-3 font-sans font-light uppercase text-[#183B2B]">
              Research &amp; Business Intelligence
            </h1>
            <h2 className="section-title mt-6 font-sans font-light uppercase text-[#183B2B]">
              Turning Questions Into Meaningful Information
            </h2>
            <div className="mt-5 space-y-4 text-base leading-7 text-[#52665A]">
              <p>
                Good decisions require more than assumptions. They require relevant information, an understanding of the issues at hand and the ability to interpret what the available evidence reveals.
              </p>
              <p>
                Summit Lab&apos;s business survey services provide organisations with an opportunity to gather information relating to specific business questions and areas of interest.
              </p>
              <p>
                Through structured survey activities, organisations can obtain feedback, understand perceptions and examine issues that may influence their operations, services, employees or customers.
              </p>
              <p>
                Our interest is in helping clients move beyond simply collecting responses towards obtaining information that can support informed discussions and decision-making.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="research-services-title" className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 lg:px-12">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#168447]">Our Research Services</p>
            <h2 id="research-services-title" className="section-title mt-3 font-sans font-light uppercase text-[#183B2B]">
              What our research services address
            </h2>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <article className="border border-[#DDE8DD] bg-[#F7FAF7] p-6 sm:p-7">
              <h3 className="font-serif text-xl font-semibold text-[#183B2B]">Business and Market Understanding</h3>
              <p className="mt-3 text-sm leading-6 text-[#52665A]">
                Gathering information that helps organisations understand their business environment, market conditions and areas requiring attention.
              </p>
            </article>
            <article className="border border-[#DDE8DD] bg-[#F7FAF7] p-6 sm:p-7">
              <h3 className="font-serif text-xl font-semibold text-[#183B2B]">Customer and Stakeholder Feedback</h3>
              <p className="mt-3 text-sm leading-6 text-[#52665A]">
                Collecting feedback that enables organisations to understand experiences, perceptions and expectations.
              </p>
            </article>
            <article className="border border-[#DDE8DD] bg-[#F7FAF7] p-6 sm:p-7">
              <h3 className="font-serif text-xl font-semibold text-[#183B2B]">Employee and Workplace Insights</h3>
              <p className="mt-3 text-sm leading-6 text-[#52665A]">
                Using structured surveys to explore workplace experiences, employee perceptions and organisational issues.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section aria-labelledby="research-platform-title" className="bg-[#183B2B] text-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 lg:px-12">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#A5CE39]">A dedicated public-facing research platform</p>
            <h2 id="research-platform-title" className="section-title mt-3 font-serif">
              Research, shared with purpose
            </h2>
            <p className="mt-4 leading-7 text-white/80">
              The Summit Lab website brings research participation and approved public findings together. This allows the website to become more than a corporate brochure: it can also share research findings and engage the public.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <a href="#survey-participation" className="group border border-white/20 bg-white/5 p-6 transition-colors hover:border-[#A5CE39]/70 hover:bg-white/10 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A5CE39]">Research &amp; Surveys</p>
              <h3 className="mt-3 font-serif text-2xl font-semibold">Take part in a survey</h3>
              <p className="mt-3 text-sm leading-6 text-white/75">
                Explore surveys Summit Lab has made publicly available and share your perspective.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white">
                View public surveys <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </a>
            <a href="#research-findings" className="group border border-white/20 bg-white/5 p-6 transition-colors hover:border-[#A5CE39]/70 hover:bg-white/10 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A5CE39]">Research Findings</p>
              <h3 className="mt-3 font-serif text-2xl font-semibold">Explore published insights</h3>
              <p className="mt-3 text-sm leading-6 text-white/75">
                Published survey results, key statistics, charts and research summaries can be presented in an accessible format.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white">
                About our findings <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </a>
          </div>
        </div>
      </section>

      <section id="research-findings" aria-labelledby="research-findings-title" className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 lg:px-12">
          <div className="grid gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
            <div className="flex size-12 items-center justify-center rounded-full bg-[#EAF4EA] text-[#168447]">
              <LineChart aria-hidden="true" className="size-6" />
            </div>
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#168447]">Evidence for better decisions</p>
              <h2 id="research-findings-title" className="section-title mt-2 font-sans font-light uppercase text-[#183B2B]">
                Research Findings
              </h2>
              <p className="mt-4 leading-7 text-[#52665A]">
                Summit Lab shares published survey results, key statistics, charts and research summaries in an accessible format. Only findings approved for public access belong on this public website; survey management and reporting remain internal operational capabilities.
              </p>
              <div className="mt-6 rounded-lg border border-dashed border-[#C9D9CA] bg-[#F7FAF7] p-5">
                <p className="text-sm font-semibold text-[#183B2B]">Public findings</p>
                <p className="mt-1 text-sm leading-6 text-[#52665A]">
                  No approved research findings are currently available to display.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="survey-participation" aria-labelledby="public-surveys-title" className="border-t border-[#DDE8DD] bg-[#F7FAF7]">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 lg:px-12">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#168447]">Take part</p>
            <h2 id="public-surveys-title" className="section-title mt-3 font-sans font-light uppercase text-[#183B2B]">
              Share your perspective
            </h2>
            <p className="mt-3 leading-7 text-[#52665A]">
              Participate in a current Summit Lab survey and contribute feedback to research that supports informed decisions.
            </p>
          </div>

          {error && <p role="alert" className="mt-8 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</p>}
          {loading ? (
            <p role="status" className="mt-8 text-sm text-muted-foreground">Loading public surveys…</p>
          ) : !error && surveys.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed border-[#C9D9CA] bg-white p-10 text-center">
              <ClipboardList aria-hidden="true" className="mx-auto size-8 text-[#168447]" />
              <p className="mt-3 font-medium text-[#183B2B]">No public surveys are available right now</p>
              <p className="mt-1 text-sm text-muted-foreground">Please check back later.</p>
            </div>
          ) : (
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {surveys.map((survey) => (
                <Card key={survey.id} className="border-[#DDE8DD] bg-white shadow-sm">
                  <CardHeader>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <CardTitle className="font-serif text-xl text-[#183B2B]">{survey.title}</CardTitle>
                      <Badge variant="outline">{humanize(survey.status)}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-6 text-[#52665A]">
                      {survey.description || "Share your perspective in this Summit Lab research survey."}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5EAE6] pt-4">
                      <span className="text-sm text-muted-foreground">{survey.departmentName ?? "Summit Lab"}</span>
                      <Link
                        className="inline-flex items-center gap-2 rounded-md bg-[#168447] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#116B39] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447]"
                        to={survey.publicParticipationUrl}
                      >
                        Take Survey <ArrowRight aria-hidden="true" className="size-4" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
