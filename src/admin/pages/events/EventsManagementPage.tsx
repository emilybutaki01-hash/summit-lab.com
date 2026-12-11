import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Archive, CalendarPlus, Pencil, Plus, Send, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/forms/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { PERMISSIONS } from "@/config/permissions.config";
import { usePermissions } from "@/features/auth/hooks/use-permissions";
import { eventsService } from "@/features/events/api/events-service";
import { eventRequestFromForm } from "@/features/events/utils/event-request";
import type {
  CalendarEvent,
  EventCategory,
  EventListQuery,
  EventRequest,
  EventStatus,
} from "@/features/events/types";

type AdminTab = "events" | "categories";

const statuses: EventStatus[] = ["DRAFT", "PUBLISHED", "ARCHIVED"];
const inputClass = "mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm";
const textAreaClass = "mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm";

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  const parts: string[] = [];
  if (hours) parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
  if (remainingMinutes) parts.push(`${remainingMinutes} min`);
  return parts.join(" ") || "Less than a minute";
}

function displayDate(value: string) {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.valueOf())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return <label className="block text-sm font-medium">{label}{children}</label>;
}

function StatusBadge({ status }: { status: EventStatus }) {
  const style = {
    DRAFT: "bg-muted text-muted-foreground",
    PUBLISHED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
    ARCHIVED: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  }[status];
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${style}`}>{status}</span>;
}

export default function EventsManagementPage() {
  const { hasPermission } = usePermissions();
  const canCreate = hasPermission(PERMISSIONS.EVENT_CREATE);
  const canUpdate = hasPermission(PERMISSIONS.EVENT_UPDATE);
  const canPublish = hasPermission(PERMISSIONS.EVENT_PUBLISH);
  const canDelete = hasPermission(PERMISSIONS.EVENT_DELETE);
  const canManageCategories = hasPermission(PERMISSIONS.EVENT_CATEGORY_MANAGE);

  const [activeTab, setActiveTab] = useState<AdminTab>("events");
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [categories, setCategories] = useState<EventCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState<EventStatus | "ALL">("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCategory, setEditingCategory] = useState<EventCategory | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const actionRef = useRef(false);

  const query = useMemo<EventListQuery>(() => ({
    page,
    size: 20,
    search: search.trim() || undefined,
    categoryId: categoryId || undefined,
    status: status === "ALL" ? undefined : status,
  }), [categoryId, page, search, status]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setPageError("");
    eventsService.listAdmin(query)
      .then((result) => {
        if (!active) return;
        setEvents(result.content);
        setTotalPages(result.totalPages);
      })
      .catch((cause: unknown) => {
        if (active) setPageError(cause instanceof Error ? cause.message : "Unable to load events.");
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [query]);

  useEffect(() => {
    let active = true;
    eventsService.listAdminCategories()
      .then((result) => active && setCategories(result))
      .catch((cause: unknown) => {
        if (active) setCategoryError(cause instanceof Error ? cause.message : "Unable to load event categories.");
      })
      .finally(() => active && setCategoriesLoading(false));
    return () => { active = false; };
  }, []);

  function refreshEvents() {
    const queryNow = {
      page,
      size: 20,
      search: search.trim() || undefined,
      categoryId: categoryId || undefined,
      status: status === "ALL" ? undefined : status,
    };
    return eventsService.listAdmin(queryNow).then((result) => {
      setEvents(result.content);
      setTotalPages(result.totalPages);
    });
  }

  async function runEventAction(
    eventId: string,
    action: () => Promise<unknown>,
    successMessage: string,
  ) {
    if (actionRef.current) return;
    actionRef.current = true;
    setBusyEventId(eventId);
    try {
      await action();
      toast.success(successMessage);
      await refreshEvents();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "The event action could not be completed.");
    } finally {
      actionRef.current = false;
      setBusyEventId(null);
    }
  }

  async function beginEdit(event: CalendarEvent) {
    setFormError("");
    try {
      const current = await eventsService.getAdmin(event.id);
      setEditingEvent(current);
      setFormOpen(true);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Unable to load this event.");
    }
  }

  async function saveEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (actionRef.current) return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    let payload: EventRequest;
    try {
      payload = eventRequestFromForm(new FormData(form));
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "Check the event details.");
      return;
    }

    actionRef.current = true;
    setSaving(true);
    setFormError("");
    try {
      if (editingEvent) {
        await eventsService.update(editingEvent.id, payload);
        toast.success("Event changes saved.");
      } else {
        await eventsService.create(payload);
        toast.success("Event created as a draft.");
      }
      setFormOpen(false);
      setEditingEvent(null);
      await refreshEvents();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "The event could not be saved.";
      setFormError(message);
      toast.error(message);
    } finally {
      actionRef.current = false;
      setSaving(false);
    }
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newCategoryName.trim();
    if (!name) {
      setCategoryError("Category name is required.");
      return;
    }
    if (actionRef.current) return;
    actionRef.current = true;
    setSaving(true);
    setCategoryError("");
    try {
      await eventsService.createCategory(name);
      setNewCategoryName("");
      setCategories(await eventsService.listAdminCategories());
      toast.success("Event category created.");
    } catch (cause) {
      setCategoryError(cause instanceof Error ? cause.message : "Unable to create the category.");
      toast.error(cause instanceof Error ? cause.message : "Unable to create the category.");
    } finally {
      actionRef.current = false;
      setSaving(false);
    }
  }

  async function renameCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingCategory || actionRef.current) return;
    const name = categoryName.trim();
    if (!name) {
      setCategoryError("Category name is required.");
      return;
    }
    actionRef.current = true;
    setSaving(true);
    setCategoryError("");
    try {
      await eventsService.updateCategory(editingCategory.id, name);
      setCategories(await eventsService.listAdminCategories());
      setEditingCategory(null);
      toast.success("Event category updated.");
    } catch (cause) {
      setCategoryError(cause instanceof Error ? cause.message : "Unable to update the category.");
      toast.error(cause instanceof Error ? cause.message : "Unable to update the category.");
    } finally {
      actionRef.current = false;
      setSaving(false);
    }
  }

  async function deleteCategory(category: EventCategory) {
    if (!window.confirm(`Delete the "${category.name}" category?`)) return;
    if (actionRef.current) return;
    actionRef.current = true;
    setSaving(true);
    setCategoryError("");
    try {
      await eventsService.deleteCategory(category.id);
      setCategories(await eventsService.listAdminCategories());
      toast.success("Event category deleted.");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Unable to delete the category.";
      setCategoryError(message);
      toast.error(message);
    } finally {
      actionRef.current = false;
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Calendar</p>
          <h1 className="mt-1 text-2xl font-semibold">Events management</h1>
          <p className="mt-2 text-sm text-muted-foreground">Create, publish and manage Summit Lab events.</p>
        </div>
        {activeTab === "events" && canCreate && (
          <Button onClick={() => { setEditingEvent(null); setFormError(""); setFormOpen(true); }}>
            <CalendarPlus /> Create event
          </Button>
        )}
      </header>

      <div className="flex gap-2 border-b border-border" role="tablist" aria-label="Event management sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "events"}
          onClick={() => setActiveTab("events")}
          className={`inline-flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold ${activeTab === "events" ? "border-primary text-foreground" : "border-transparent text-muted-foreground"}`}
        >
          <CalendarPlus className="size-4" /> Events
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "categories"}
          onClick={() => setActiveTab("categories")}
          className={`inline-flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold ${activeTab === "categories" ? "border-primary text-foreground" : "border-transparent text-muted-foreground"}`}
        >
          <Tags className="size-4" /> Categories
        </button>
      </div>

      {activeTab === "events" ? (
        <section className="space-y-5" aria-label="Events">
          <div className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-[minmax(12rem,1fr)_minmax(10rem,0.6fr)_minmax(10rem,0.6fr)]">
            <label className="text-sm font-medium">
              Search events
              <Input value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }} placeholder="Search title or description" className="mt-1" />
            </label>
            <label className="text-sm font-medium">
              Category
              <select value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setPage(0); }} className={inputClass}>
                <option value="">All categories</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium">
              Publication status
              <select value={status} onChange={(event) => { setStatus(event.target.value as EventStatus | "ALL"); setPage(0); }} className={inputClass}>
                <option value="ALL">All statuses</option>
                {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>

          {formOpen && (
            <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">{editingEvent ? "Edit event" : "Create event"}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Event duration is calculated automatically from its start and end times.</p>
                </div>
                <Button type="button" variant="outline" onClick={() => { setFormOpen(false); setEditingEvent(null); setFormError(""); }}>Cancel</Button>
              </div>
              <form className="space-y-4" onSubmit={(event) => void saveEvent(event)}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Event title">
                    <Input name="title" required maxLength={220} defaultValue={editingEvent?.title ?? ""} className="mt-1" />
                  </Field>
                  <Field label="Category">
                    <select name="categoryId" required defaultValue={editingEvent?.categoryId ?? ""} className={inputClass}>
                      <option value="" disabled>Select a category</option>
                      {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </select>
                  </Field>
                  <Field label="Event date">
                    <Input name="eventDate" type="date" required defaultValue={editingEvent?.eventDate ?? ""} className="mt-1" />
                  </Field>
                  <Field label="Venue">
                    <Input name="venue" required maxLength={255} defaultValue={editingEvent?.venue ?? ""} className="mt-1" />
                  </Field>
                  <Field label="Start time">
                    <Input name="startTime" type="time" required defaultValue={editingEvent?.startTime.slice(0, 5) ?? ""} className="mt-1" />
                  </Field>
                  <Field label="End time">
                    <Input name="endTime" type="time" required defaultValue={editingEvent?.endTime.slice(0, 5) ?? ""} className="mt-1" />
                  </Field>
                </div>
                <Field label="Full description">
                  <Textarea name="description" required maxLength={8000} rows={6} defaultValue={editingEvent?.description ?? ""} className={textAreaClass} />
                </Field>
                {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
                {!categoriesLoading && !categoryError && categories.length === 0 && (
                <p className="text-sm text-muted-foreground">Create an event category in the Categories tab before saving.</p>
                )}
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving…" : editingEvent ? "Save changes" : "Create draft"}
                </Button>
              </form>
            </section>
          )}

          {pageError && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{pageError}</p>}
          {loading ? (
            <p role="status" className="py-8 text-center text-sm text-muted-foreground">Loading events…</p>
          ) : pageError ? null : events.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-5 py-12 text-center text-sm text-muted-foreground">No events match these filters.</p>
          ) : (
            <div className="space-y-3">
              {events.map((event) => (
                <article key={event.id} className="rounded-xl border border-border bg-card p-4 sm:p-5">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold">{event.title}</h2>
                        <StatusBadge status={event.status} />
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {event.categoryName} · {displayDate(event.eventDate)} · {event.startTime.slice(0, 5)} · {formatDuration(event.durationMinutes)} · {event.venue}
                      </p>
                      <p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted-foreground">{event.description}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      {canUpdate && (
                        <Button type="button" variant="outline" size="sm" disabled={saving || busyEventId === event.id} onClick={() => void beginEdit(event)}>
                          <Pencil /> Edit
                        </Button>
                      )}
                      {canPublish && event.status === "DRAFT" && (
                        <Button type="button" size="sm" disabled={busyEventId === event.id} onClick={() => void runEventAction(event.id, () => eventsService.publish(event.id), "Event published.")}>
                          <Send /> Publish
                        </Button>
                      )}
                      {canPublish && event.status === "PUBLISHED" && (
                        <Button type="button" variant="outline" size="sm" disabled={busyEventId === event.id} onClick={() => {
                          if (window.confirm(`Unpublish "${event.title}"?`)) {
                            void runEventAction(event.id, () => eventsService.unpublish(event.id), "Event unpublished.");
                          }
                        }}>
                          Unpublish
                        </Button>
                      )}
                      {canUpdate && event.status !== "ARCHIVED" && (
                        <Button type="button" variant="outline" size="sm" disabled={busyEventId === event.id} onClick={() => {
                          if (window.confirm(`Archive "${event.title}"?`)) {
                            void runEventAction(event.id, () => eventsService.archive(event.id), "Event archived.");
                          }
                        }}>
                          <Archive /> Archive
                        </Button>
                      )}
                      {canDelete && (
                        <Button type="button" variant="destructive" size="sm" disabled={busyEventId === event.id} onClick={() => {
                          if (window.confirm(`Permanently delete "${event.title}"? This cannot be undone.`)) {
                            void runEventAction(event.id, () => eventsService.delete(event.id), "Event deleted.");
                          }
                        }}>
                          <Trash2 /> Delete
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
          {!loading && totalPages > 1 && (
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">Page {page + 1} of {totalPages}</p>
              <div className="flex gap-2">
                <Button type="button" variant="outline" disabled={page === 0} onClick={() => setPage((current) => current - 1)}>Previous</Button>
                <Button type="button" variant="outline" disabled={page + 1 >= totalPages} onClick={() => setPage((current) => current + 1)}>Next</Button>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-5" aria-label="Event categories">
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-lg font-semibold">Event categories</h2>
            <p className="mt-1 text-sm text-muted-foreground">Categories are used to organise public Calendar events.</p>
            {canManageCategories && (
              <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={(event) => void saveCategory(event)}>
                <Input aria-label="New category name" value={newCategoryName} onChange={(event) => setNewCategoryName(event.target.value)} maxLength={120} placeholder="Category name" required />
                <Button type="submit" disabled={saving}><Plus /> {saving ? "Saving…" : "Add category"}</Button>
              </form>
            )}
            {categoriesLoading ? (
              <p role="status" className="mt-3 text-sm text-muted-foreground">Loading event categories…</p>
            ) : categoryError ? (
              <p role="alert" className="mt-3 text-sm text-destructive">{categoryError}</p>
            ) : null}
          </div>
          {categoriesLoading || (categoryError && !categories.length) ? null : categories.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-5 py-12 text-center text-sm text-muted-foreground">No event categories are available.</p>
          ) : (
            <div className="divide-y divide-border rounded-xl border border-border bg-card">
              {categories.map((category) => (
                <div key={category.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                  {editingCategory?.id === category.id ? (
                    <form className="flex flex-1 flex-col gap-2 sm:flex-row" onSubmit={(event) => void renameCategory(event)}>
                      <Input value={categoryName} onChange={(event) => setCategoryName(event.target.value)} maxLength={120} aria-label="Category name" required autoFocus />
                      <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
                      <Button type="button" size="sm" variant="outline" onClick={() => setEditingCategory(null)}>Cancel</Button>
                    </form>
                  ) : (
                    <>
                      <p className="font-medium">{category.name}</p>
                      {canManageCategories && (
                        <div className="flex gap-2">
                          <Button type="button" size="sm" variant="outline" onClick={() => { setEditingCategory(category); setCategoryName(category.name); setCategoryError(""); }}>Rename</Button>
                          <Button type="button" size="sm" variant="destructive" disabled={saving} onClick={() => void deleteCategory(category)}><Trash2 /> Delete</Button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
