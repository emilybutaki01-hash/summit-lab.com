import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { routes } from "@/config/routes.config";
import { trainingsService } from "@/features/trainings/api/trainings-service";
import type { Training } from "@/features/trainings/types";

export default function PublicTrainingDetailPage() {
  const { idOrSlug } = useParams<{ idOrSlug: string }>();
  const [training, setTraining] = useState<Training | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!idOrSlug) {
      setLoading(false);
      setError("The training programme could not be found.");
      return;
    }

    let active = true;
    setLoading(true);
    setError("");
    trainingsService.getPublic(idOrSlug)
      .then((result) => {
        if (active) setTraining(result);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load this training programme.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [idOrSlug]);

  return (
    <main className="min-h-screen bg-white px-5 py-12 text-[#082F2A] sm:px-8 sm:py-16">
      <article className="mx-auto max-w-5xl">
        <Link
          to={routes.trainings}
          className="text-sm font-semibold text-[#087653] underline underline-offset-4"
        >
          Back to training programmes
        </Link>

        {loading ? (
          <p role="status" className="mt-8 text-sm text-gray-600">Loading training programme...</p>
        ) : error ? (
          <p role="alert" className="mt-8 text-sm text-red-700">{error}</p>
        ) : training ? (
          <section className="mt-8 space-y-6">
            {training.categoryName && (
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#064B3B]">
                {training.categoryName}
              </p>
            )}
            <h1 className="page-title font-sans font-light uppercase text-[#064B3B]">{training.title}</h1>
            {training.shortDescription && (
              <p className="max-w-3xl text-lg leading-8 text-gray-600">{training.shortDescription}</p>
            )}

            <dl className="grid gap-4 border-y border-[#DDE2DD] bg-[#F7F8F6] p-5 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold uppercase text-[#52665A]">Duration</dt>
                <dd className="mt-2 text-sm font-medium">{training.durationHours} hours</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-[#52665A]">Delivery</dt>
                <dd className="mt-2 text-sm font-medium">{training.defaultDeliveryMode}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-[#52665A]">Fee</dt>
                <dd className="mt-2 text-sm font-medium">
                  {training.fee === null ? "Contact us" : training.fee.toLocaleString()}
                </dd>
              </div>
            </dl>

            <section>
              <h2 className="text-xl font-bold text-[#064B3B]">About this training</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-700">{training.description}</p>
            </section>
            {training.objectives && (
              <section>
                <h2 className="text-xl font-bold text-[#064B3B]">Objectives</h2>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-700">{training.objectives}</p>
              </section>
            )}
            {training.learningOutcomes && (
              <section>
                <h2 className="text-xl font-bold text-[#064B3B]">Learning outcomes</h2>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-700">{training.learningOutcomes}</p>
              </section>
            )}
            {training.certificateAwarded && (
              <p className="text-sm font-medium">Certificate awarded on completion</p>
            )}
            <Link
              to={routes.contact}
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#087653] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Enquire about this training
            </Link>
          </section>
        ) : (
          <p className="mt-8 text-sm text-gray-600">Training programme not found.</p>
        )}
      </article>
    </main>
  );
}
