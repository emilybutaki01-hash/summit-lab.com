import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { routes } from "@/config/routes.config";
import { consultingService } from "@/features/consulting/api/consulting-service";
import type { ConsultingService } from "@/features/consulting/types";

const toTitleCase = (value: string) =>
  value.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, prefix, character) => `${prefix}${character.toUpperCase()}`);

const preview = (value: string, length = 220) => {
  const text = value.trim();
  if (text.length <= length) return text;
  const excerpt = text.slice(0, length);
  const boundary = excerpt.lastIndexOf(" ");
  return `${(boundary > length * 0.65 ? excerpt.slice(0, boundary) : excerpt).trimEnd()}…`;
};

export default function ConsultancyUpdatesSection() {
  const [services, setServices] = useState<ConsultingService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    let active = true;
    consultingService
      .listAllPublicServices()
      .then((records) => active && setServices(records))
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="consultancy-updates" aria-labelledby="consultancy-updates-title" className="bg-white">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-18 lg:px-12 lg:py-20">
        <div className="border-l-4 border-[#168447] pl-4 sm:pl-5">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#168447]">Consultancy Updates</p>
          <h2 id="consultancy-updates-title" className="parallax-heading-2 mt-2 text-[#004B37]">Consultancy Updates</h2>
          <p className="parallax-copy mt-3 max-w-3xl text-[#52665A]">Explore our latest consultancy activities, projects and professional support services.</p>
        </div>

        {loading ? (
          <p role="status" className="parallax-copy mt-8 text-[#52665A]">Loading consultancy updates...</p>
        ) : error ? (
          <p role="alert" className="parallax-copy mt-8 rounded-lg border border-[#DDE8DD] bg-[#F7F9F6] px-4 py-4 text-[#52665A]">Consultancy updates are currently unavailable.</p>
        ) : services.length === 0 ? (
          <p className="parallax-copy mt-8 rounded-lg border border-[#DDE8DD] bg-[#F7F9F6] px-4 py-4 text-[#52665A]">No consultancy updates are available at the moment.</p>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {services.map((service, index) => (
              <motion.article
                key={service.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: index * 0.05, ease: "easeOut" }}
                className="flex flex-col rounded-xl border border-[#DDE8DD] bg-[#F7F9F6] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#168447] hover:shadow-md sm:p-6"
              >
                {service.categoryName && <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#52765D]">{service.categoryName}</p>}
                <h3 className="parallax-heading-3 mt-1 text-[#183B2B]">{toTitleCase(service.title)}</h3>
                <p className="parallax-copy mt-3 flex-1 text-[#52665A]">{preview(service.summary || service.description)}</p>
                <Link to={routes.consultancyServiceFor(service.slug)} className="mt-5 w-fit text-sm font-semibold text-[#168447] hover:underline">View update</Link>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
