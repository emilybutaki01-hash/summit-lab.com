import type { EventRequest } from "../types";

function requiredText(form: FormData, name: string, label: string) {
  const value = String(form.get(name) ?? "").trim();
  if (!value) throw new Error(`${label} is required.`);
  return value;
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function timeWithSeconds(value: string, label: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(value)) {
    throw new Error(`Enter a valid ${label}.`);
  }
  return value.length === 5 ? `${value}:00` : value;
}

export function eventRequestFromForm(form: FormData): EventRequest {
  const startTime = timeWithSeconds(requiredText(form, "startTime", "Start time"), "start time");
  const endTime = timeWithSeconds(requiredText(form, "endTime", "End time"), "end time");
  if (endTime <= startTime) {
    throw new Error("The end time must be later than the start time on the same day.");
  }

  const eventDate = requiredText(form, "eventDate", "Event date");
  if (!validDate(eventDate)) throw new Error("Event date must use the yyyy-MM-dd format.");

  return {
    title: requiredText(form, "title", "Event title"),
    categoryId: requiredText(form, "categoryId", "Category"),
    eventDate,
    startTime,
    endTime,
    venue: requiredText(form, "venue", "Venue"),
    description: requiredText(form, "description", "Description"),
  };
}
