import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { trainingsService } from "@/features/trainings/api/trainings-service";
import type { Training } from "@/features/trainings/types";
import { routes } from "@/config/routes.config";

export default function TrainingUpdates() {
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    trainingsService
      .listPublic()
      .then((records) => {
        if (active) setTrainings(records);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load training programmes."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const targetId = window.location.hash.slice(1);
    if (!targetId.startsWith("training-")) return;
    document.getElementById(targetId)?.scrollIntoView({ block: "start" });
  }, [trainings]);

  return (
    <section className="bg-[#EAF8ED] py-10 text-[#082F2A] sm:py-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#064B3B]">
              Training Updates
            </span>

            <h2 className="section-title mt-2 font-serif text-[#064B3B]">
              Published Training Programmes
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#082F2A]">
              Explore our training programmes and the skills they are designed
              to build.
            </p>
          </div>

          <Link
            to={routes.contact}
            className="inline-flex items-center text-sm font-semibold text-[#087653] transition-colors hover:text-[#064B3B]"
          >
            Enquire About Training
          </Link>
        </div>

        {loading ? (
          <p role="status" className="mt-8 text-sm text-[#082F2A]">
            Loading training programmes...
          </p>
        ) : error ? (
          <p role="alert" className="mt-8 text-sm font-medium text-[#064B3B]">
            {error}
          </p>
        ) : trainings.length === 0 ? (
          <div className="mt-8 max-w-2xl py-5">
            <h3 className="font-serif text-xl font-bold text-[#064B3B]">
              Training information coming soon
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#082F2A]">
              Information about upcoming training programmes will be published
              here. Contact Summit Lab to discuss your training needs or enquire
              about available programmes.
            </p>

            <Link
              to={routes.contact}
              className="mt-4 inline-flex min-h-11 items-center justify-center rounded-md bg-[#087653] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#066347]"
            >
              Contact Summit Lab
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            {trainings.map((training) => (
              <article
                key={training.id}
                id={`training-${training.id}`}
                className="scroll-mt-24 grid gap-4 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-8"
              >
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#064B3B]">
                    {training.title}
                  </h3>
                  <dl className="mt-3 space-y-1 text-xs leading-5 text-[#082F2A]">
                    <div>
                      <dt className="inline font-semibold">Duration: </dt>
                      <dd className="inline">{training.durationHours} hours</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold">Delivery: </dt>
                      <dd className="inline">{training.defaultDeliveryMode}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold">Fee: </dt>
                      <dd className="inline">
                        {training.fee === null ? "Contact us" : training.fee.toLocaleString()}
                      </dd>
                    </div>
                  </dl>
                </div>
                <div className="space-y-3">
                  <p className="text-sm leading-6 text-[#082F2A]">
                    {training.shortDescription}
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-[#082F2A]">
                    {training.description}
                  </p>
                  {training.objectives && (
                    <p className="whitespace-pre-wrap text-sm leading-6 text-[#082F2A]">
                      <strong>Objectives:</strong> {training.objectives}
                    </p>
                  )}
                  {training.learningOutcomes && (
                    <p className="whitespace-pre-wrap text-sm leading-6 text-[#082F2A]">
                      <strong>Learning outcomes:</strong> {training.learningOutcomes}
                    </p>
                  )}
                  {training.certificateAwarded && (
                    <p className="text-sm font-medium text-[#082F2A]">
                      Certificate awarded on completion
                    </p>
                  )}
                  <div className="flex flex-wrap gap-4">
                    <Link
                      to={routes.publicTrainingFor(training.id)}
                      className="inline-flex items-center text-sm font-semibold text-[#087653] hover:text-[#064B3B]"
                    >
                      View programme details
                    </Link>
                    <Link
                      to={routes.contact}
                      className="inline-flex items-center text-sm font-semibold text-[#087653] hover:text-[#064B3B]"
                    >
                      Enquire about this training
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}