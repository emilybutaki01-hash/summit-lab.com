import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { eventsService } from "@/features/events/api/events-service";
import type { CalendarEvent, EventCategory } from "@/features/events/types";
import { consultingService } from "@/features/consulting/api/consulting-service";
import type { ConsultingService, EnquiryRequest } from "@/features/consulting/types";
import { trainingsService } from "@/features/trainings/api/trainings-service";
import type {
  Training,
  TrainingEnquiryRequest,
  TrainingRegistrationRequest,
  TrainingSession,
} from "@/features/trainings/types";

type ListState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: T[]; warning?: string };

type TrainingCalendarItem = {
  programme: Training | null;
  session: TrainingSession | null;
};

type SelectedItem =
  | { kind: "event"; item: CalendarEvent }
  | { kind: "training"; item: TrainingCalendarItem }
  | { kind: "consultancy"; item: ConsultingService };

type DetailState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      event?: CalendarEvent;
      training?: Training;
      session?: TrainingSession;
      service?: ConsultingService;
      warning?: string;
    };

const preview = (value: string, length = 165) => {
  const text = value.trim();
  if (text.length <= length) return text;
  const excerpt = text.slice(0, length);
  const boundary = excerpt.lastIndexOf(" ");
  return `${(boundary > length * 0.65 ? excerpt.slice(0, boundary) : excerpt).trimEnd()}…`;
};

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  const parts: string[] = [];
  if (hours) parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
  if (remainingMinutes) parts.push(`${remainingMinutes} min`);
  return parts.join(" ") || "Less than a minute";
}

function formatDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.valueOf())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(date);
}

function formatDateTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.valueOf())
    ? value
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: "long",
        timeStyle: "short",
      }).format(date);
}

function toTitleCase(value: string) {
  return value.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, prefix, character) => `${prefix}${character.toUpperCase()}`);
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return <label className="block text-sm font-medium text-foreground">{label}{children}</label>;
}

function CalendarCard({
  category,
  title,
  meta,
  description,
  onReadMore,
  action,
  reducedMotion,
}: {
  category: string;
  title?: string;
  meta?: string[];
  description?: string;
  onReadMore?: () => void;
  action?: { label: string; onClick: () => void };
  reducedMotion: boolean;
}) {
  return (
    <motion.article
      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reducedMotion ? 0 : 0.4, ease: "easeOut" }}
      className="flex min-h-[330px] flex-col rounded-[20px] border border-[#D3E4BD] bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#168447]/10 dark:border-[#2B3958] dark:bg-[#18223C] sm:min-h-[390px] sm:p-[30px]"
    >
      <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#168447] dark:text-[#A5CE39]">
        {category}
      </p>
      {title ? (
        <>
          <h3 className="mt-5 line-clamp-2 font-serif text-[24px] font-semibold leading-[1.28] text-[#004B37] dark:text-[#EEF1F8] sm:text-[26px]">
            {title}
          </h3>
          {!!meta?.length && (
            <p className="mt-3 text-sm text-[#52665A] dark:text-[#A5AEC4]">{meta.join(" · ")}</p>
          )}
          {description && (
            <p className="mt-4 flex-1 font-serif text-base leading-7 text-[#52665A] dark:text-[#A5AEC4]">
              {preview(description)}
            </p>
          )}
          <div className="mt-auto flex flex-wrap gap-3 pt-6">
            {onReadMore && (
              <button
                type="button"
                onClick={onReadMore}
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#D3E4BD] px-5 text-sm font-semibold text-[#004B37] transition-colors hover:border-[#168447] hover:bg-[#F4F9EE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447] dark:border-[#2B3958] dark:text-[#EEF1F8] dark:hover:bg-[#202D4B]"
              >
                Read more
              </button>
            )}
            {action && (
              <button
                type="button"
                onClick={action.onClick}
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#168447] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#004B37] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A5CE39] dark:bg-[#A5CE39] dark:text-[#101827] dark:hover:bg-[#B7DA5A]"
              >
                {action.label}
              </button>
            )}
          </div>
        </>
      ) : (
        <p className="mt-8 flex-1 text-sm leading-6 text-[#52665A] dark:text-[#A5AEC4]">{description}</p>
      )}
    </motion.article>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-2xl bg-[#EDF5E5] px-4 py-3 dark:bg-[#202D4B] sm:px-[17px] sm:py-3.5">
      <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#52665A] dark:text-[#A5AEC4]">{label}</dt>
      <dd className="mt-1 break-words font-serif text-base text-[#163B2B] dark:text-[#EEF1F8]">{value}</dd>
    </div>
  );
}

function DetailSection({ title, content }: { title: string; content: string }) {
  if (!content.trim()) return null;
  return (
    <section>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 whitespace-pre-line font-serif text-base leading-7 text-muted-foreground">{content}</p>
    </section>
  );
}

function CategoryStateCard({
  category,
  state,
  emptyMessage,
}: {
  category: string;
  state: ListState<never>;
  emptyMessage: string;
}) {
  if (state.status === "loading") {
    return (
      <div role="status" aria-label={`Loading ${category.toLowerCase()}`} className="min-h-[330px] animate-pulse rounded-[20px] border border-[#D3E4BD] bg-white p-6 dark:border-[#2B3958] dark:bg-[#18223C] sm:min-h-[390px] sm:p-[30px]">
        <span className="block h-3 w-32 rounded bg-[#E8F3D8] dark:bg-[#293655]" />
        <span className="mt-8 block h-6 w-3/4 rounded bg-[#E8F3D8] dark:bg-[#293655]" />
        <span className="mt-4 block h-4 w-full rounded bg-[#E8F3D8] dark:bg-[#293655]" />
      </div>
    );
  }
  const message = state.status === "error"
    ? state.message
    : emptyMessage;
  return <CalendarCard category={category} description={message} reducedMotion />;
}

export function CalendarUpdatesSection() {
  const [events, setEvents] = useState<ListState<CalendarEvent>>({ status: "loading" });
  const [eventCategories, setEventCategories] = useState<EventCategory[]>([]);
  const [categoryError, setCategoryError] = useState("");
  const [trainingItems, setTrainingItems] = useState<ListState<TrainingCalendarItem>>({ status: "loading" });
  const [consultancy, setConsultancy] = useState<ListState<ConsultingService>>({ status: "loading" });
  const [selection, setSelection] = useState<SelectedItem | null>(null);
  const [detail, setDetail] = useState<DetailState>({ status: "loading" });
  const [formMode, setFormMode] = useState<"register" | "enquiry" | null>(null);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [formComplete, setFormComplete] = useState(false);
  const submitRef = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    let active = true;
    eventsService.listAllPublic()
      .then((items) => active && setEvents({ status: "ready", items }))
      .catch((cause: unknown) => active && setEvents({
        status: "error",
        message: cause instanceof Error ? cause.message : "Published events are currently unavailable.",
      }));
    eventsService.listPublicCategories()
      .then((items) => active && setEventCategories(items))
      .catch((cause: unknown) => active && setCategoryError(
        cause instanceof Error ? cause.message : "Event categories could not be loaded.",
      ));

    Promise.allSettled([
      trainingsService.listPublic(),
      trainingsService.listUpcomingSessions(),
    ]).then(([programmesResult, sessionsResult]) => {
      if (!active) return;
      if (programmesResult.status === "rejected") {
        setTrainingItems({
          status: "error",
          message: "Published training programmes are currently unavailable.",
        });
        return;
      }

      const programmes = programmesResult.value;
      if (sessionsResult.status === "rejected") {
        const items = programmes.map((programme) => ({ programme, session: null }));
        setTrainingItems({
          status: "ready",
          items,
          warning: "Upcoming session dates are temporarily unavailable.",
        });
        return;
      }

      const sessions = sessionsResult.value;
      const programmesById = new Map(programmes.map((programme) => [programme.id, programme]));
      const scheduledProgrammeIds = new Set(sessions.map((session) => session.programmeId));
      const items: TrainingCalendarItem[] = [
        ...sessions.map((session) => ({
          session,
          programme: programmesById.get(session.programmeId) ?? null,
        })),
        ...programmes
          .filter((programme) => !scheduledProgrammeIds.has(programme.id))
          .map((programme) => ({ programme, session: null })),
      ];
      setTrainingItems({ status: "ready", items });
    });

    consultingService.listAllPublicServices()
      .then((items) => active && setConsultancy({ status: "ready", items }))
      .catch((cause: unknown) => active && setConsultancy({
        status: "error",
        message: cause instanceof Error ? cause.message : "Consultancy services are currently unavailable.",
      }));

    return () => { active = false; };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selection && !dialog.open) dialog.showModal();
    if (!selection && dialog.open) dialog.close();
  }, [selection]);

  useEffect(() => {
    if (!selection) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dialogRef.current?.close();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [selection]);

  useEffect(() => {
    if (!selection) return;
    let active = true;
    setDetail({ status: "loading" });
    setFormMode(null);
    setFormError("");
    setFormComplete(false);

    if (selection.kind === "event") {
      eventsService.getPublic(selection.item.id)
        .then((event) => active && setDetail({ status: "ready", event }))
        .catch((cause: unknown) => active && setDetail({
          status: "error",
          message: cause instanceof Error ? cause.message : "The event details could not be loaded.",
        }));
    } else if (selection.kind === "training") {
      const programme = selection.item.programme;
      if (programme?.slug) {
        trainingsService.getPublic(programme.slug)
          .then((training) => active && setDetail({
            status: "ready",
            training,
            session: selection.item.session ?? undefined,
          }))
          .catch((cause: unknown) => active && setDetail({
            status: "ready",
            session: selection.item.session ?? undefined,
            warning: cause instanceof Error ? cause.message : "Additional programme details could not be loaded.",
          }));
      } else {
        setDetail({
          status: "ready",
          session: selection.item.session ?? undefined,
          training: programme ?? undefined,
        });
      }
    } else {
      consultingService.getPublicService(selection.item.slug)
        .then((service) => active && setDetail({ status: "ready", service }))
        .catch((cause: unknown) => active && setDetail({
          status: "error",
          message: cause instanceof Error ? cause.message : "The consultancy details could not be loaded.",
        }));
    }

    return () => { active = false; };
  }, [selection]);

  const categoryNames = new Map(eventCategories.map((category) => [category.id, category.name]));
  const closeDialog = () => dialogRef.current?.close();

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitRef.current || selection?.kind !== "training" || !selection.item.session) return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const payload: TrainingRegistrationRequest = {
      sessionId: selection.item.session.id,
      participantName: String(data.get("participantName") ?? "").trim(),
      participantEmail: String(data.get("participantEmail") ?? "").trim(),
      participantPhone: String(data.get("participantPhone") ?? "").trim() || undefined,
      organizationName: String(data.get("organizationName") ?? "").trim() || undefined,
      jobTitle: String(data.get("jobTitle") ?? "").trim() || undefined,
      notes: String(data.get("notes") ?? "").trim() || undefined,
    };
    submitRef.current = true;
    setFormSaving(true);
    setFormError("");
    try {
      await trainingsService.register(payload);
      setFormComplete(true);
      toast.success("Your training registration has been received.");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Your registration could not be submitted.";
      setFormError(message);
      toast.error(message);
    } finally {
      submitRef.current = false;
      setFormSaving(false);
    }
  }

  async function submitConsultancyEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitRef.current || selection?.kind !== "consultancy") return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const service = selection.item;
    const payload: EnquiryRequest = {
      serviceId: service.id,
      organizationName: String(data.get("organizationName") ?? "").trim(),
      contactName: String(data.get("contactName") ?? "").trim(),
      contactEmail: String(data.get("contactEmail") ?? "").trim(),
      contactPhone: String(data.get("contactPhone") ?? "").trim() || undefined,
      subject: `Consultancy enquiry: ${service.title}`,
      scopeDetails: String(data.get("scopeDetails") ?? "").trim(),
    };
    submitRef.current = true;
    setFormSaving(true);
    setFormError("");
    try {
      await consultingService.submitEnquiry(payload);
      setFormComplete(true);
      toast.success("Your consultancy enquiry has been received.");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Your enquiry could not be submitted.";
      setFormError(message);
      toast.error(message);
    } finally {
      submitRef.current = false;
      setFormSaving(false);
    }
  }

  async function submitTrainingEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitRef.current || selection?.kind !== "training") return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const programme = selection.item.programme;
    const payload: TrainingEnquiryRequest = {
      programmeId: programme?.id,
      organizationName: String(data.get("organizationName") ?? "").trim() || undefined,
      contactName: String(data.get("contactName") ?? "").trim(),
      contactEmail: String(data.get("contactEmail") ?? "").trim(),
      contactPhone: String(data.get("contactPhone") ?? "").trim() || undefined,
      participantCount: Number(data.get("participantCount")) || undefined,
      message: String(data.get("message") ?? "").trim(),
    };
    submitRef.current = true;
    setFormSaving(true);
    setFormError("");
    try {
      await trainingsService.submitEnquiry(payload);
      setFormComplete(true);
      toast.success("Your training enquiry has been received.");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Your training enquiry could not be submitted.";
      setFormError(message);
      toast.error(message);
    } finally {
      submitRef.current = false;
      setFormSaving(false);
    }
  }

  const eventItems = events.status === "ready" ? events.items : [];
  const trainingFeed = trainingItems.status === "ready" ? trainingItems.items : [];
  const consultancyItems = consultancy.status === "ready" ? consultancy.items : [];

  return (
    <section
      id="calendar-updates"
      aria-labelledby="calendar-updates-title"
      className="scroll-mt-24 bg-[#F4F9EE] py-16 text-[#10291A] dark:bg-[#101827] dark:text-[#EEF1F8] sm:py-[82px]"
    >
      <div className="mx-auto max-w-[1328px] px-5 sm:px-8 lg:px-12">
        <div>
          <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#168447] dark:text-[#A5CE39]">Calendar</p>
          <h2
            id="calendar-updates-title"
            className="mt-5 text-[clamp(34px,4vw,48px)] font-semibold leading-tight tracking-[-0.025em] text-[#10291A] dark:text-[#EEF1F8]"
          >
            What’s on at Summit Lab
          </h2>
          <p className="mt-5 font-serif text-base leading-7 text-[#52665A] dark:text-[#A5AEC4] sm:text-lg">
            The latest updates, training opportunities and consultancy services in one place.
          </p>
        </div>

        {categoryError && events.status === "ready" && (
          <p role="status" className="mt-4 text-sm text-muted-foreground">Event categories are currently unavailable.</p>
        )}
        {trainingItems.status === "ready" && trainingItems.warning && (
          <p role="status" className="mt-4 text-sm text-muted-foreground">{trainingItems.warning}</p>
        )}

        <div className="mt-10 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-[25px]">
          {events.status === "ready" && eventItems.length > 0 ? eventItems.map((item) => (
            <CalendarCard
              key={item.id}
              category="Events & Updates"
              title={item.title}
              meta={[
                item.categoryName || categoryNames.get(item.categoryId) || "",
                formatDate(item.eventDate),
                formatDuration(item.durationMinutes),
                item.venue,
              ].filter(Boolean)}
              description={item.description}
              reducedMotion={prefersReducedMotion}
              onReadMore={() => setSelection({ kind: "event", item })}
            />
          )) : (
            <CategoryStateCard
              category="Events & Updates"
              emptyMessage="No published events or updates are scheduled right now."
              state={events.status === "ready"
                ? { status: "ready", items: [] }
                : events}
            />
          )}

          {trainingItems.status === "ready" && trainingFeed.length > 0 ? trainingFeed.map((item, index) => {
            const title = item.session?.programmeTitle ?? item.programme?.title;
            const categoryName = item.session?.programmeCategoryName || item.programme?.categoryName;
            const duration = item.session
              ? formatDuration(item.session.durationMinutes)
              : item.programme
                ? `${item.programme.durationHours} ${item.programme.durationHours === 1 ? "hour" : "hours"}`
                : "";
            const meta = [
              categoryName || "",
              item.session ? formatDateTime(item.session.startsAt) : "",
              duration,
              item.session?.venue ?? "",
            ].filter(Boolean);
            return (
              <CalendarCard
                key={item.session?.id ?? item.programme?.id ?? `training-${index}`}
                category="Trainings"
                title={title}
                meta={meta}
                description={item.session?.programmeDescription || item.programme?.shortDescription || item.programme?.description || ""}
                reducedMotion={prefersReducedMotion}
                onReadMore={() => setSelection({ kind: "training", item })}
                action={item.session ? {
                  label: "Reserve a Seat",
                  onClick: () => setSelection({ kind: "training", item }),
                } : undefined}
              />
            );
          }) : (
            <CategoryStateCard
              category="Trainings"
              emptyMessage="No published training programmes or upcoming sessions are available right now."
              state={trainingItems.status === "ready"
                ? { status: "ready", items: [] }
                : trainingItems}
            />
          )}

          {consultancy.status === "ready" && consultancyItems.length > 0 ? consultancyItems.map((item) => (
            <CalendarCard
              key={item.id}
              category="Consultancy"
              title={toTitleCase(item.title)}
              meta={item.categoryName ? [item.categoryName] : undefined}
              description={item.summary || item.description}
              reducedMotion={prefersReducedMotion}
              onReadMore={() => setSelection({ kind: "consultancy", item })}
              action={{
                label: "Make an enquiry",
              onClick: () => setSelection({ kind: "consultancy", item }),
              }}
            />
          )) : (
            <CategoryStateCard
              category="Consultancy"
              emptyMessage="No published consultancy services are available right now."
              state={consultancy.status === "ready"
                ? { status: "ready", items: [] }
                : consultancy}
            />
          )}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="calendar-detail-title"
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,950px)] max-w-[950px] overflow-hidden border-0 bg-transparent p-0 text-foreground shadow-none backdrop:bg-[#080F1D]/75 max-sm:bottom-0 max-sm:top-auto max-sm:m-0 max-sm:max-h-[94dvh] max-sm:w-full"
        onClose={() => {
          setSelection(null);
          setFormMode(null);
          setFormError("");
        }}
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeDialog();
        }}
      >
        <div className="max-h-[90dvh] overflow-y-auto overscroll-contain rounded-[24px] border border-[#D3E4BD] bg-white text-card-foreground shadow-2xl dark:border-[#202D4B] dark:bg-[#18223C] max-sm:max-h-[94dvh] max-sm:rounded-b-none">
          <div className="flex items-start justify-between gap-5 px-5 pb-4 pt-6 sm:px-[34px] sm:pt-[34px]">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#168447] dark:text-[#A5CE39]">
                {selection?.kind === "event"
                  ? "Events & Updates"
                  : selection?.kind === "training"
                    ? "Trainings"
                    : selection
                      ? "Consultancy"
                      : "Calendar"}
              </p>
              <h2 id="calendar-detail-title" className="mt-2 font-serif text-2xl font-semibold leading-tight text-[#004B37] dark:text-[#EEF1F8] sm:text-[34px]">
                {selection?.kind === "event"
                  ? selection.item.title
                  : selection?.kind === "training"
                    ? selection.item.session?.programmeTitle ?? selection.item.programme?.title
                    : selection?.kind === "consultancy"
                      ? toTitleCase(selection.item.title)
                      : ""}
              </h2>
            </div>
            <button
              type="button"
              onClick={closeDialog}
              aria-label="Close details"
              className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#D3E4BD] text-foreground transition-colors hover:bg-[#F4F9EE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447] dark:border-[#2B3958] dark:hover:bg-[#202D4B]"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>

          <div className="px-5 pb-7 sm:px-[34px] sm:pb-9">
            {detail.status === "loading" ? (
              <p role="status" className="py-12 text-center text-sm text-muted-foreground">Loading details…</p>
            ) : detail.status === "error" ? (
              <p role="alert" className="py-12 text-center text-sm text-destructive">{detail.message}</p>
            ) : (
              <>
                {detail.warning && <p role="status" className="mb-4 text-sm text-muted-foreground">{detail.warning}</p>}
                {detail.event && <EventDetails event={detail.event} categoryNames={categoryNames} />}
                {(detail.training || detail.session) && (
                  <TrainingDetails training={detail.training} session={detail.session} />
                )}
                {detail.service && <ConsultancyDetails service={detail.service} />}

                {formMode === "register" && selection?.kind === "training" && selection.item.session && (
                  <TrainingRegistrationForm
                    saving={formSaving}
                    complete={formComplete}
                    error={formError}
                    onSubmit={submitRegistration}
                  />
                )}
                {formMode === "enquiry" && selection?.kind === "consultancy" && (
                  <ConsultancyEnquiryForm
                    saving={formSaving}
                    complete={formComplete}
                    error={formError}
                    onSubmit={submitConsultancyEnquiry}
                  />
                )}
                {formMode === "enquiry" && selection?.kind === "training" && (
                  <TrainingEnquiryForm
                    saving={formSaving}
                    complete={formComplete}
                    error={formError}
                    onSubmit={submitTrainingEnquiry}
                  />
                )}
              </>
            )}
          </div>

          <footer className="flex flex-col-reverse gap-3 border-t border-[#D3E4BD] px-5 py-5 dark:border-[#2B3958] sm:flex-row sm:justify-end sm:px-[34px]">
            <button
              type="button"
              onClick={closeDialog}
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#D3E4BD] px-5 text-sm font-semibold text-foreground hover:bg-[#F4F9EE] dark:border-[#2B3958] dark:hover:bg-[#202D4B]"
            >
              Close
            </button>
            {selection?.kind === "training" && detail.status === "ready" && !formMode && (
              <>
                {selection.item.programme && (
                  <button
                    type="button"
                    onClick={() => { setFormMode("enquiry"); setFormError(""); setFormComplete(false); }}
                    className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#D3E4BD] px-5 text-sm font-semibold text-foreground hover:bg-[#F4F9EE] dark:border-[#2B3958] dark:hover:bg-[#202D4B]"
                  >
                    Enquire about training
                  </button>
                )}
                {selection.item.session && (
                  <button
                    type="button"
                    onClick={() => { setFormMode("register"); setFormError(""); setFormComplete(false); }}
                    className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#168447] px-5 text-sm font-semibold text-white hover:bg-[#004B37] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A5CE39] dark:bg-[#A5CE39] dark:text-[#101827] dark:hover:bg-[#B7DA5A]"
                  >
                    Reserve a Seat
                  </button>
                )}
              </>
            )}
            {selection?.kind === "consultancy" && detail.status === "ready" && !formMode && (
              <button
                type="button"
                onClick={() => { setFormMode("enquiry"); setFormError(""); setFormComplete(false); }}
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#168447] px-5 text-sm font-semibold text-white hover:bg-[#004B37] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A5CE39] dark:bg-[#A5CE39] dark:text-[#101827] dark:hover:bg-[#B7DA5A]"
              >
                Make an enquiry
              </button>
            )}
          </footer>
        </div>
      </dialog>
    </section>
  );
}

function EventDetails({
  event,
  categoryNames,
}: {
  event: CalendarEvent;
  categoryNames: Map<string, string>;
}) {
  return (
    <article className="space-y-6">
      <dl className="grid gap-3 sm:grid-cols-3">
        <DetailField label="Category" value={event.categoryName || categoryNames.get(event.categoryId) || ""} />
        <DetailField label="Date" value={formatDate(event.eventDate)} />
        <DetailField label="Duration" value={formatDuration(event.durationMinutes)} />
        <DetailField label="Start time" value={event.startTime.slice(0, 5)} />
        <DetailField label="End time" value={event.endTime.slice(0, 5)} />
        <DetailField label="Venue" value={event.venue} />
      </dl>
      <DetailSection title="About this event" content={event.description} />
    </article>
  );
}

function TrainingDetails({
  training,
  session,
}: {
  training?: Training;
  session?: TrainingSession;
}) {
  const category = session?.programmeCategoryName || training?.categoryName;
  return (
    <article className="space-y-6">
      <dl className="grid gap-3 sm:grid-cols-3">
        {category && <DetailField label="Category" value={category} />}
        {session && <DetailField label="Session" value={session.cohortTitle} />}
        {session && <DetailField label="Session code" value={session.sessionCode} />}
        {session && <DetailField label="Start" value={formatDateTime(session.startsAt)} />}
        {session && <DetailField label="End" value={formatDateTime(session.endsAt)} />}
        {session && <DetailField label="Duration" value={formatDuration(session.durationMinutes)} />}
        {session?.venue && <DetailField label="Venue" value={session.venue} />}
        {session && <DetailField label="Delivery" value={session.deliveryMode} />}
        {session?.meetingLink && <DetailField label="Meeting link" value={session.meetingLink} />}
        {session?.facilitatorUsername && <DetailField label="Facilitator" value={session.facilitatorUsername} />}
        {session && <DetailField label="Session status" value={session.status.replaceAll("_", " ")} />}
        {training && !session && <DetailField label="Programme duration" value={`${training.durationHours} ${training.durationHours === 1 ? "hour" : "hours"}`} />}
        {training && !session && <DetailField label="Delivery" value={training.defaultDeliveryMode} />}
        {training?.fee !== null && training?.fee !== undefined && (
          <DetailField label="Fee" value={training.fee.toLocaleString()} />
        )}
        {session && <DetailField label="Places" value={`${session.enrolledCount} enrolled of ${session.maxCapacity}`} />}
      </dl>
      {(training?.shortDescription || session?.programmeDescription) && (
        <p className="font-serif text-lg leading-8 text-muted-foreground">
          {training?.shortDescription || session?.programmeDescription}
        </p>
      )}
      <DetailSection title="About this training" content={training?.description || session?.programmeDescription || ""} />
      {training?.objectives && <DetailSection title="Objectives" content={training.objectives} />}
      {training?.learningOutcomes && <DetailSection title="Learning outcomes" content={training.learningOutcomes} />}
      {training?.certificateAwarded && (
        <p className="text-sm font-medium text-muted-foreground">Certificate awarded on completion</p>
      )}
    </article>
  );
}

function ConsultancyDetails({ service }: { service: ConsultingService }) {
  return (
    <article className="space-y-6">
      {service.categoryName && (
        <dl className="grid gap-3 sm:grid-cols-3">
          <DetailField label="Category" value={service.categoryName} />
          {service.departmentName && <DetailField label="Department" value={service.departmentName} />}
        </dl>
      )}
      {service.summary && <p className="font-serif text-lg leading-8 text-muted-foreground">{service.summary}</p>}
      <DetailSection title="Service details" content={service.description} />
      {service.objectives && <DetailSection title="Objectives" content={service.objectives} />}
      {service.scope && <DetailSection title="Scope" content={service.scope} />}
      {service.requirements && <DetailSection title="Requirements" content={service.requirements} />}
    </article>
  );
}

function FormMessage({
  complete,
  error,
}: {
  complete: boolean;
  error: string;
}) {
  if (complete) {
    return <p role="status" className="rounded-lg bg-[#E8F3D8] p-3 text-sm text-[#004B37] dark:bg-[#203B32] dark:text-[#B7DA5A]">Thank you. Your submission has been received.</p>;
  }
  return error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null;
}

function TrainingRegistrationForm({
  saving,
  complete,
  error,
  onSubmit,
}: {
  saving: boolean;
  complete: boolean;
  error: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form className="mt-8 space-y-4 border-t border-border pt-6" onSubmit={onSubmit}>
      <div>
        <h3 className="text-lg font-semibold text-foreground">Reserve a seat</h3>
        <p className="mt-1 text-sm text-muted-foreground">Complete the participant details to register for this session.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Participant name"><input name="participantName" required maxLength={150} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></Field>
        <Field label="Email address"><input name="participantEmail" type="email" required maxLength={180} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></Field>
        <Field label="Phone number (optional)"><input name="participantPhone" maxLength={50} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></Field>
        <Field label="Organisation (optional)"><input name="organizationName" maxLength={180} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></Field>
        <Field label="Job title (optional)"><input name="jobTitle" maxLength={120} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></Field>
      </div>
      <Field label="Notes (optional)"><textarea name="notes" maxLength={1000} rows={3} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" /></Field>
      <FormMessage complete={complete} error={error} />
      <button type="submit" disabled={saving || complete} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#168447] px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#A5CE39] dark:text-[#101827]">
        {saving ? "Submitting…" : complete ? "Registration received" : "Submit registration"}
      </button>
    </form>
  );
}

function TrainingEnquiryForm({
  saving,
  complete,
  error,
  onSubmit,
}: {
  saving: boolean;
  complete: boolean;
  error: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form className="mt-8 space-y-4 border-t border-border pt-6" onSubmit={onSubmit}>
      <h3 className="text-lg font-semibold text-foreground">Training enquiry</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Contact name"><input name="contactName" required maxLength={140} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></Field>
        <Field label="Email address"><input name="contactEmail" type="email" required maxLength={180} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></Field>
        <Field label="Phone number (optional)"><input name="contactPhone" maxLength={50} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></Field>
        <Field label="Organisation (optional)"><input name="organizationName" maxLength={180} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></Field>
        <Field label="Number of participants (optional)"><input name="participantCount" type="number" min={1} step={1} className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></Field>
      </div>
      <Field label="Message"><textarea name="message" required rows={4} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" /></Field>
      <FormMessage complete={complete} error={error} />
      <button type="submit" disabled={saving || complete} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#168447] px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#A5CE39] dark:text-[#101827]">
        {saving ? "Submitting…" : complete ? "Enquiry received" : "Submit enquiry"}
      </button>
    </form>
  );
}

function ConsultancyEnquiryForm({
  saving,
  complete,
  error,
  onSubmit,
}: {
  saving: boolean;
  complete: boolean;
  error: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form className="mt-8 space-y-4 border-t border-border pt-6" onSubmit={onSubmit}>
      <div>
        <h3 className="text-lg font-semibold text-foreground">Make a consultancy enquiry</h3>
        <p className="mt-1 text-sm text-muted-foreground">Share your requirements. This is an enquiry, not an appointment booking.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Contact name"><input name="contactName" required className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></Field>
        <Field label="Email address"><input name="contactEmail" type="email" required className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></Field>
        <Field label="Organisation name"><input name="organizationName" required className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></Field>
        <Field label="Phone number (optional)"><input name="contactPhone" className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" /></Field>
      </div>
      <Field label="How can we help?"><textarea name="scopeDetails" required rows={4} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" /></Field>
      <FormMessage complete={complete} error={error} />
      <button type="submit" disabled={saving || complete} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#168447] px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#A5CE39] dark:text-[#101827]">
        {saving ? "Submitting…" : complete ? "Enquiry received" : "Submit enquiry"}
      </button>
    </form>
  );
}
