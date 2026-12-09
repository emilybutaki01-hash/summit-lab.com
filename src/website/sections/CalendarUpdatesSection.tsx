import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { routes } from "@/config/routes.config";
import { trainingsService } from "@/features/trainings/api/trainings-service";
import { consultingService } from "@/features/consulting/api/consulting-service";
import type { Training } from "@/features/trainings/types";
import type { ConsultingService } from "@/features/consulting/types";

type CalendarItem =
  | { type: "Training"; title: string; description: string; href: string; id: string }
  | { type: "Consultancy"; title: string; description: string; href: string; id: string };

const preview = (value: string, length = 150) => {
  const text = value.trim();
  if (text.length <= length) return text;
  const excerpt = text.slice(0, length);
  const boundary = excerpt.lastIndexOf(" ");
  return `${(boundary > length * 0.65 ? excerpt.slice(0, boundary) : excerpt).trimEnd()}…`;
};

function toCalendarItems(trainings: Training[], services: ConsultingService[]): CalendarItem[] {
  return [
    ...trainings.map((training) => ({
      type: "Training" as const,
      title: training.title,
      description: preview(training.shortDescription || training.description),
      href: `${routes.eventsUpdates}#training-updates`,
      id: `training-${training.id}`,
    })),
    ...services.map((service) => ({
      type: "Consultancy" as const,
      title: service.title,
      description: preview(service.summary || service.description),
      href: `${routes.eventsUpdates}#consultancy-updates`,
      id: `consultancy-${service.id}`,
    })),
  ];
}

export function CalendarUpdatesSection() {
  const [items, setItems] = useState<CalendarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    let active = true;

    Promise.all([
      trainingsService.listPublic(),
      consultingService.listAllPublicServices(),
    ])
      .then(([trainings, consultancyPage]) => {
        if (!active) return;
        setItems(toCalendarItems(trainings, consultancyPage));
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading || error || items.length === 0) return null;

  return (
    <section
      id="calendar-updates"
      aria-labelledby="calendar-updates-title"
      className="scroll-mt-24 overflow-hidden bg-[#F3F7F3] text-[#082F2A]"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <div className="flex items-end justify-between gap-6 border-b border-[#DDE7DE] pb-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#168447]">
              CALENDAR
            </p>
            <h2 id="calendar-updates-title" className="parallax-heading-2 mt-2 text-[#004B37]">
              Upcoming Events
            </h2>
          </div>
          <span aria-hidden="true" className="hidden h-1 w-16 rounded-full bg-[#A5CE39] sm:block" />
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, index) => (
              <motion.article
                key={item.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: index * 0.04, ease: "easeOut" }}
                className="group flex min-h-44 flex-col rounded-xl border border-[#DDE7DE] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#168447] hover:shadow-md"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#168447]">
                  {item.type}
                </p>
                <h3 className="parallax-heading-3 mt-2 text-[#004B37]">{item.title}</h3>
                <p className="parallax-copy mt-2 flex-1 text-sm text-[#52665A]">{item.description}</p>
                <Link
                  to={item.href}
                  className="mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#168447] transition-colors hover:text-[#004B37] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168447]"
                >
                  View update <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </motion.article>
            ))}
        </div>
      </div>
    </section>
  );
}
