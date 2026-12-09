import { ContactDetailsCard } from "@/features/contact/components/contact-details-card"
import { EnquiryForm } from "@/features/contact/components/enquiry-form"

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative scroll-mt-24 overflow-hidden bg-[#F7F8F6] py-16 text-[#123524] sm:py-20 lg:py-24"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 size-[34rem] rounded-full bg-[#BFE3CB]/60 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="max-w-3xl">
          <div className="flex items-center gap-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0f4a30]">Contact Summit Lab</p>
            <span aria-hidden="true" className="hidden h-px w-40 bg-[#0f4a30]/40 sm:block" />
          </div>
          <h1 id="contact-heading" className="page-title mt-4 text-2xl font-sans font-light uppercase text-[#0f4a30] sm:text-3xl lg:text-[2.25rem]">
            Let&apos;s Start a Conversation.
          </h1>
          <p className="mt-5 text-base leading-relaxed sm:text-lg">
            Every organisation has different requirements. Whether you are exploring a training programme, seeking consultancy support or looking to conduct a business survey, we welcome the opportunity to understand your needs.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[#123524]/85">
            Get in touch with Summit Lab and let us discuss how we can support your objectives.
          </p>
        </div>

        <div className="mt-12 grid gap-7 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-8">
          <ContactDetailsCard />
          <EnquiryForm />
        </div>
      </div>
    </section>
  )
}
