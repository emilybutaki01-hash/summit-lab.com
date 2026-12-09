import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { trainingsService } from "@/features/trainings/api/trainings-service";
import type { Training } from "@/features/trainings/types";

const PREVIEW_LENGTH = 220;
const ease = [0.22, 1, 0.36, 1] as const;

const toTitleCase = (value: string) =>
  value.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, prefix, character) => `${prefix}${character.toUpperCase()}`);

export function getTrainingPreview(
  training: Pick<Training, "shortDescription" | "description">,
) {
  const content = training.shortDescription.trim() || training.description.trim();
  if (content.length <= PREVIEW_LENGTH) return content;

  const excerpt = content.slice(0, PREVIEW_LENGTH);
  const lastWordBoundary = excerpt.lastIndexOf(" ");
  const preview =
    lastWordBoundary > PREVIEW_LENGTH * 0.65
      ? excerpt.slice(0, lastWordBoundary)
      : excerpt;

  return `${preview.trimEnd()}…`;
}

const deliveryLabels: Record<Training["defaultDeliveryMode"], string> = {
  ONLINE: "Online",
  PHYSICAL: "In person",
  HYBRID: "Hybrid",
};

export default function TrainingUpdates({ sectionId = "training-programmes" }: { sectionId?: string }) {
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTraining, setSelectedTraining] = useState<Training | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const readMoreButtonRef = useRef<HTMLButtonElement | null>(null);
  const returnScrollPositionRef = useRef(0);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const animate = !prefersReducedMotion;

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
              : "Training programmes request failed."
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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (selectedTraining && dialog && !dialog.open) dialog.showModal();
  }, [selectedTraining]);

  const closeDetails = () => dialogRef.current?.close();

  const handleDialogClose = () => {
    setSelectedTraining(null);
    window.requestAnimationFrame(() => {
      readMoreButtonRef.current?.focus({ preventScroll: true });
      window.scrollTo({ top: returnScrollPositionRef.current, behavior: "auto" });
    });
  };

  return (
    <section
      id={sectionId}
      className="relative overflow-hidden bg-[#F3F7F3] pb-5 pt-6 text-[#082F2A] sm:pb-6 sm:pt-8"
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-10 w-full"
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
      >
        <path d="M0 0H1440V12C1080 64 360 64 0 12Z" fill="#FFFFFF" />
      </svg>
      <div className="relative mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <motion.div
            initial={animate ? { opacity: 0, y: 20 } : false}
            whileInView={animate ? { opacity: 1, y: 0 } : undefined}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.6, ease }}
          >
            <span className="text-[11px] font-bold tracking-[0.18em] text-[#168447]">
              Training Updates
            </span>

            <p className="parallax-copy mt-3 max-w-2xl text-[#405A4E]">
              Explore our available training programmes and discover the
              knowledge, practical skills and professional competencies they are
              designed to develop.
            </p>
            <p className="parallax-copy mt-3 max-w-2xl text-[#405A4E]">
              Whether you are seeking to strengthen existing capabilities or
              acquire new skills, our published programmes provide information
              about available learning opportunities.
            </p>
          </motion.div>

        </div>

        {loading ? (
          <p role="status" className="parallax-copy mt-8 text-[#082F2A]">
            Loading training programmes...
          </p>
        ) : error ? (
          <div
            role="status"
            className="mt-4 rounded-xl border border-[#DCE9DD] bg-[#EAF4EC] px-4 py-4 text-center shadow-sm sm:px-6 sm:py-5"
          >
            <p className="parallax-copy font-semibold text-[#004B37]">
              No training programmes are available at the moment.
            </p>
          </div>
        ) : trainings.length === 0 ? (
          <div className="mt-4 rounded-xl border border-[#DCE9DD] bg-[#EAF4EC] px-4 py-4 text-center shadow-sm sm:px-6 sm:py-5">
            <h3 className="parallax-heading-3 text-[#004B37]">
              No training programmes are available at the moment.
            </h3>

          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {trainings.map((training, index) => (
              <motion.article
                key={training.id}
                id={`training-${training.id}`}
                aria-labelledby={`training-title-${training.id}`}
                initial={animate ? { opacity: 0, y: 22 } : false}
                whileInView={animate ? { opacity: 1, y: 0 } : undefined}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: animate ? index * 0.1 : 0,
                  ease,
                }}
                whileHover={animate ? { y: -4 } : undefined}
                className="scroll-mt-24 group relative flex flex-col rounded-md bg-white p-5 shadow-sm ring-1 ring-[#DDE7DE] transition-shadow duration-300 hover:shadow-md sm:p-6"
              >
                <div className="flex flex-col items-start">
                  <span
                    aria-hidden="true"
                    className="mb-5 h-1 w-12 rounded-full bg-[#A5CE39]"
                  />
                  {training.categoryName && (
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#168447]">
                      {training.categoryName}
                    </p>
                  )}
                  <h3
                    id={`training-title-${training.id}`}
                    className="parallax-heading-3 mt-1 uppercase text-[#064B3B]"
                  >
                    {toTitleCase(training.title)}
                  </h3>
                  <p className="parallax-copy mt-3 text-[#082F2A]">
                    {getTrainingPreview(training)}
                  </p>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={(event) => {
                      returnScrollPositionRef.current = window.scrollY;
                      readMoreButtonRef.current = event.currentTarget;
                      setSelectedTraining(training);
                    }}
                    className="mt-4 inline-flex min-h-11 items-center font-semibold text-[#087653] underline-offset-4 transition-colors hover:text-[#064B3B] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168447]"
                  >
                    Read more
                  </button>
                </div>
                <dl className="mt-6 grid grid-cols-2 content-start gap-x-5 gap-y-3 border-t border-[#E1E9E2] pt-5 text-sm leading-5 text-[#082F2A]">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#52645A]">
                      Duration
                    </dt>
                    <dd className="mt-1">
                      {training.durationHours}{" "}
                      {training.durationHours === 1 ? "hour" : "hours"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#52645A]">
                      Delivery
                    </dt>
                    <dd className="mt-1">{deliveryLabels[training.defaultDeliveryMode]}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#52645A]">
                      Fee
                    </dt>
                    <dd className="mt-1">
                      {training.fee === null
                        ? "Contact us"
                        : training.fee.toLocaleString()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#52645A]">
                      Certificate
                    </dt>
                    <dd className="mt-1">
                      {training.certificateAwarded ? "Awarded on completion" : "Not included"}
                    </dd>
                  </div>
                </dl>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {selectedTraining && (
        <dialog
          ref={dialogRef}
          aria-labelledby={`training-dialog-title-${selectedTraining.id}`}
          onClose={handleDialogClose}
          onCancel={(event) => {
            event.preventDefault();
            closeDetails();
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              closeDetails();
            }
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeDetails();
          }}
          className="fixed inset-0 m-auto max-h-[min(90dvh,48rem)] w-[calc(100%-1rem)] max-w-3xl overflow-hidden border-0 bg-transparent p-0 text-[#082F2A] shadow-2xl backdrop:bg-[#0C2118]/70 sm:w-[calc(100%-2rem)]"
        >
          <div className="flex max-h-[min(90dvh,48rem)] flex-col overflow-hidden rounded-lg bg-white">
            <header className="flex items-start gap-4 border-b border-[#DDE2DD] px-5 py-4 sm:px-7">
              <button
                type="button"
                autoFocus
                aria-label="Back to Trainings"
                onClick={closeDetails}
                className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#087653] transition-colors hover:bg-[#EAF4EC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447]"
              >
                <ArrowLeft aria-hidden="true" size={20} />
              </button>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#168447]">
                  Programme details
                </p>
                <h2
                  id={`training-dialog-title-${selectedTraining.id}`}
                  className="parallax-heading-2 mt-1 uppercase text-[#064B3B]"
                >
                  {toTitleCase(selectedTraining.title)}
                </h2>
              </div>
            </header>

            <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7 sm:py-7">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-lg bg-[#F3F8F4] p-4 text-sm sm:grid-cols-4 sm:p-5">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[#52645A]">
                    Duration
                  </dt>
                  <dd className="mt-1 font-medium">
                    {selectedTraining.durationHours}{" "}
                    {selectedTraining.durationHours === 1 ? "hour" : "hours"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[#52645A]">
                    Delivery
                  </dt>
                  <dd className="mt-1 font-medium">
                    {deliveryLabels[selectedTraining.defaultDeliveryMode]}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[#52645A]">
                    Fee
                  </dt>
                  <dd className="mt-1 font-medium">
                    {selectedTraining.fee === null
                      ? "Contact us"
                      : selectedTraining.fee.toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[#52645A]">
                    Certificate
                  </dt>
                  <dd className="mt-1 font-medium">
                    {selectedTraining.certificateAwarded
                      ? "Awarded on completion"
                      : "Not included"}
                  </dd>
                </div>
              </dl>

              {selectedTraining.shortDescription &&
                selectedTraining.shortDescription !== selectedTraining.description && (
                  <p className="parallax-copy mt-6 text-[#52645A]">
                    {selectedTraining.shortDescription}
                  </p>
                )}

              <div className="mt-7 space-y-6">
                <section aria-labelledby="training-dialog-description">
                  <h3
                    id="training-dialog-description"
                    className="parallax-heading-3 text-[#064B3B]"
                  >
                    Programme description
                  </h3>
                  <p className="parallax-copy mt-2 whitespace-pre-wrap text-[#253B31]">
                    {selectedTraining.description || selectedTraining.shortDescription}
                  </p>
                </section>

                {selectedTraining.objectives && (
                  <section aria-labelledby="training-dialog-objectives">
                    <h3
                      id="training-dialog-objectives"
                      className="parallax-heading-3 text-[#064B3B]"
                    >
                      Objectives
                    </h3>
                    <p className="parallax-copy mt-2 whitespace-pre-wrap text-[#253B31]">
                      {selectedTraining.objectives}
                    </p>
                  </section>
                )}

                {selectedTraining.learningOutcomes && (
                  <section aria-labelledby="training-dialog-outcomes">
                    <h3
                      id="training-dialog-outcomes"
                      className="parallax-heading-3 text-[#064B3B]"
                    >
                      Learning outcomes
                    </h3>
                    <p className="parallax-copy mt-2 whitespace-pre-wrap text-[#253B31]">
                      {selectedTraining.learningOutcomes}
                    </p>
                  </section>
                )}
              </div>
            </div>
          </div>
        </dialog>
      )}

    </section>
  );
}
