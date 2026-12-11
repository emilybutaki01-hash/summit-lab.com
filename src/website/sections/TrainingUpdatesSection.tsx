import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { routes } from "@/config/routes.config";
import { trainingsService } from "@/features/trainings/api/trainings-service";
import type { Training } from "@/features/trainings/types";

const preview = (value: string, length = 220) => {
  const text = value.trim();
  if (text.length <= length) return text;
  const excerpt = text.slice(0, length);
  const boundary = excerpt.lastIndexOf(" ");
  return `${(boundary > length * 0.65 ? excerpt.slice(0, boundary) : excerpt).trimEnd()}…`;
};

export default function TrainingUpdatesSection() {
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    let active = true;
    trainingsService
      .listPublic()
      .then((records) => active && setTrainings(records))
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="training-updates" aria-labelledby="training-updates-title" className="bg-white">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-18 lg:px-12 lg:py-20">
        <div className="border-l-4 border-[#168447] pl-4 sm:pl-5">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#168447]">Training Updates</p>
          <h2 id="training-updates-title" className="parallax-heading-2 mt-2 text-[#004B37]">Training Updates</h2>
          <p className="parallax-copy mt-3 max-w-3xl text-[#52665A]">Discover our latest training programmes, learning opportunities and professional development activities.</p>
        </div>

        {loading ? (
          <p role="status" className="parallax-copy mt-8 text-[#52665A]">Loading training updates...</p>
        ) : error ? (
          <p role="alert" className="parallax-copy mt-8 rounded-lg border border-[#DDE8DD] bg-[#F7F9F6] px-4 py-4 text-[#52665A]">No training programmes are available at the moment.</p>
        ) : trainings.length === 0 ? (
          <p className="parallax-copy mt-8 rounded-lg border border-[#DDE8DD] bg-[#F7F9F6] px-4 py-4 text-[#52665A]">No training programmes are available at the moment.</p>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {trainings.map((training, index) => (
              <motion.article
                key={training.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: index * 0.05, ease: "easeOut" }}
                className="flex flex-col rounded-xl border border-[#DDE8DD] bg-[#F7F9F6] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#168447] hover:shadow-md sm:p-6"
              >
                {training.categoryName && <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#52765D]">{training.categoryName}</p>}
                <h3 className="parallax-heading-3 mt-1 text-[#183B2B]">{training.title}</h3>
                <p className="parallax-copy mt-3 flex-1 text-[#52665A]">{preview(training.shortDescription || training.description)}</p>
                {training.slug && <Link to={routes.publicTrainingFor(training.slug)} className="mt-5 w-fit text-sm font-semibold text-[#168447] hover:underline">View update</Link>}
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
