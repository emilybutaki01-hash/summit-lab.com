import { describe, expect, it } from "vitest";
import { eventRequestFromForm } from "./event-request";

function formWithTimes(startTime: string, endTime: string) {
  const form = new FormData();
  form.set("title", "Leadership Forum");
  form.set("categoryId", "category-id");
  form.set("eventDate", "2026-08-10");
  form.set("startTime", startTime);
  form.set("endTime", endTime);
  form.set("venue", "Main Hall");
  form.set("description", "A full description.");
  return form;
}

describe("eventRequestFromForm", () => {
  it("normalizes time inputs into the documented request shape", () => {
    expect(eventRequestFromForm(formWithTimes("09:00", "10:30"))).toMatchObject({
      startTime: "09:00:00",
      endTime: "10:30:00",
      eventDate: "2026-08-10",
    });
  });

  it.each([
    ["09:00", "09:00"],
    ["10:30", "09:00"],
  ])("rejects an end time that is not later than the start time (%s, %s)", (start, end) => {
    expect(() => eventRequestFromForm(formWithTimes(start, end))).toThrow(
      "The end time must be later than the start time on the same day.",
    );
  });
});
