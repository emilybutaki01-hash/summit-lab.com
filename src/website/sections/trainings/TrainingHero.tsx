import { Link } from "react-router-dom";
import { routes } from "@/config/routes.config";

const trainingHighlights = [
  {
    title: "Practical Learning",
    description: "Knowledge that translates into everyday work.",
  },
  {
    title: "People Development",
    description: "Building stronger individuals and teams.",
  },
  {
    title: "Results Focused",
    description: "Learning aligned with organisational goals.",
  },
];

export default function TrainingHero() {
  return (
    <section className="bg-[#EAF8ED] text-[#082F2A]">
      <div className="mx-auto max-w-7xl px-5 pb-2 pt-8 sm:px-8 sm:pt-10 lg:px-12">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#064B3B]">
              Professional Training &amp; Development
            </p>
            <span
              aria-hidden="true"
              className="h-px w-24 shrink-0 bg-[#77A995]"
            />
          </div>

          <h1 className="page-title mt-4 font-serif leading-tight text-[#064B3B]">
            <span className="block">Building Skills.</span>
            <span className="block">Strengthening People.</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-5 text-[#082F2A] sm:text-base sm:leading-6">
            Summit Lab Training &amp; Consultancy provides practical learning
            opportunities that strengthen professional competence, leadership
            and organisational effectiveness.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              to={routes.contact}
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#087653] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#066347]"
            >
              Enquire About Training
            </Link>
            <a
              href="#training-audiences"
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#5D907D] bg-transparent px-5 py-2.5 text-sm font-semibold text-[#064B3B] transition-colors hover:bg-white/40"
            >
              Explore Our Programmes
            </a>
          </div>
        </div>

        <div className="mt-9 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,2fr)] lg:items-start lg:gap-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#064B3B]">
              Our Approach
            </p>
            <h2 className="section-title mt-2 font-serif text-[#064B3B]">
              Learning with Purpose.
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-3 sm:gap-0">
            {trainingHighlights.map((item) => (
              <article
                key={item.title}
                className="border-l border-[#A5CCB6] pl-4 sm:pl-5 sm:pr-4"
              >
                <h3 className="font-serif text-base font-semibold leading-tight text-[#064B3B] sm:text-lg">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-[1.45] text-[#082F2A] sm:text-sm">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
