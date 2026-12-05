
import {
  BookOpenCheck,
  LineChart,
  MessagesSquare,
  ArrowRight,
} from "lucide-react";
import { CapabilityCard } from "@/website/components/CapabilityCard";
import { routes } from "@/config/routes.config"

const capabilities = [
  {
    icon: BookOpenCheck,
    title: "Professional Training",
    description:
      "We design and deliver practical training programmes that strengthen employee skills, improve performance and build organisational capacity.",
  },
  {
    icon: MessagesSquare,
    title: "Business Consultancy",
    description:
      "We work alongside organisations to assess challenges, improve processes and develop practical solutions that support better performance.",
  },
  {
    icon: LineChart,
    title: "Research and Insight",
    description:
      "We conduct research, gather meaningful data and provide evidence-based insights that help organisations make informed decisions.",
  },
];

export function ServicesSection({ standalone = false }: { standalone?: boolean }) {
  const MainHeading = standalone ? "h1" : "h2"

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-title"
      className="bg-white"
    >
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">

        {/* Section introduction */}
        <div className="max-w-3xl">
          <div className="flex items-center gap-3">
            <span className="h-[3px] w-10 bg-[#A5CE39]" />
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#168447]">
              What We Do
            </p>
          </div>

          <MainHeading
            id="capabilities-title"
            className="section-title mt-5 text-[#292D2B]"
          >
            Practical Solutions.
            <span className="block text-[#168447]">
              Meaningful Organisational Growth.
            </span>
          </MainHeading>

          <p className="mt-6 max-w-2xl text-base leading-8 text-[#626B65] sm:text-lg">
            We support organisations through tailored training, professional
            consultancy and research solutions designed around their people,
            priorities and operational needs.
          </p>
        </div>

        {/* Service cards */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {capabilities.map((capability) => (
            <CapabilityCard
              key={capability.title}
              {...capability}
            />
          ))}
        </div>

        {/* Closing statement */}
        <div className="mt-12 flex flex-col gap-5 border-t border-[#E5EAE6] pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm leading-7 text-[#626B65] sm:text-base">
            Every organisation is different. We take the time to understand
            your needs and deliver solutions that make a practical difference.
          </p>

          <a
            href={routes.contact}
            className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#168447] transition-colors hover:text-[#A5CE39]"
          >
            Talk to Our Team
            <ArrowRight size={17} />
          </a>
        </div>

      </div>
    </section>
  );
}
