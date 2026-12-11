import { afterEach, describe, expect, it, vi } from "vitest";
import { eventsService } from "./events-service";

afterEach(() => {
  vi.unstubAllGlobals();
});

const event = {
  id: "event-1",
  title: "Leadership Forum",
  categoryId: "category-1",
  categoryName: "Conferences",
  eventDate: "2026-08-10",
  startTime: "09:00:00",
  endTime: "10:30:00",
  durationMinutes: 90,
  venue: "Main Hall",
  description: "A full event description.",
  status: "DRAFT",
  publishedAt: null,
  createdAt: "2026-07-14T11:00:00Z",
  updatedAt: "2026-07-14T12:00:00Z",
};

function envelope(data: unknown) {
  return new Response(JSON.stringify({ success: true, data }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

describe("eventsService", () => {
  it("lists public events with pagination and category data", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(envelope({
        content: [event],
        page: 0,
        size: 12,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      }))
      .mockResolvedValueOnce(envelope([{ id: event.categoryId, name: event.categoryName }]));
    vi.stubGlobal("fetch", fetchMock);

    const page = await eventsService.listPublic();
    const categories = await eventsService.listPublicCategories();

    expect(page.content[0]).toMatchObject({ title: event.title, durationMinutes: 90 });
    expect(categories).toEqual([{ id: event.categoryId, name: event.categoryName }]);
    expect(String(fetchMock.mock.calls[0][0])).toMatch(
      /\/api\/v1\/public\/events\?page=0&size=12$/,
    );
    expect(String(fetchMock.mock.calls[1][0])).toMatch(/\/api\/v1\/public\/events\/categories$/);
  });

  it("uses the documented admin filters and event request body", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(envelope({
        content: [event],
        page: 1,
        size: 20,
        totalElements: 21,
        totalPages: 2,
        first: false,
        last: true,
      }))
      .mockResolvedValueOnce(envelope({ headerName: "X-XSRF-TOKEN", token: "csrf-value" }))
      .mockResolvedValueOnce(envelope(event));
    vi.stubGlobal("fetch", fetchMock);

    await eventsService.listAdmin({
      page: 1,
      size: 20,
      status: "DRAFT",
      categoryId: event.categoryId,
      search: "Forum",
    });
    const payload = {
      title: event.title,
      categoryId: event.categoryId,
      eventDate: event.eventDate,
      startTime: event.startTime,
      endTime: event.endTime,
      venue: event.venue,
      description: event.description,
    };
    await eventsService.create(payload);

    expect(String(fetchMock.mock.calls[0][0])).toContain(
      "/api/v1/admin/events?page=1&size=20&status=DRAFT&categoryId=category-1&search=Forum",
    );
    expect(String(fetchMock.mock.calls[2][0])).toMatch(/\/api\/v1\/admin\/events$/);
    expect(JSON.parse(String(fetchMock.mock.calls[2][1]?.body))).toEqual(payload);
    expect(new Headers(fetchMock.mock.calls[2][1]?.headers).get("X-XSRF-TOKEN")).toBe("csrf-value");
  });

  it("uses the dedicated lifecycle and category-management endpoints", async () => {
    const category = { id: event.categoryId, name: event.categoryName };
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/auth/csrf")) return envelope({ headerName: "X-XSRF-TOKEN", token: "csrf-value" });
      if (url.endsWith("/admin/events/categories") && init?.method === "GET") return envelope([category]);
      if (url.includes("/admin/events/categories/") || url.endsWith("/admin/events/categories")) {
        return envelope(category);
      }
      return envelope(event);
    });
    vi.stubGlobal("fetch", fetchMock);

    await eventsService.getAdmin(event.id);
    await eventsService.update(event.id, {
      title: event.title,
      categoryId: event.categoryId,
      eventDate: event.eventDate,
      startTime: event.startTime,
      endTime: event.endTime,
      venue: event.venue,
      description: event.description,
    });
    await eventsService.publish(event.id);
    await eventsService.unpublish(event.id);
    await eventsService.archive(event.id);
    await eventsService.delete(event.id);
    await eventsService.listAdminCategories();
    await eventsService.createCategory("Conferences");
    await eventsService.updateCategory(event.categoryId, "Forums");
    await eventsService.deleteCategory(event.categoryId);

    const apiCalls = fetchMock.mock.calls
      .map(([url, init]) => ({ url: String(url), method: init?.method ?? "GET" }))
      .filter(({ url }) => !url.endsWith("/auth/csrf"));
    expect(apiCalls).toEqual([
      { url: "/api/v1/admin/events/event-1", method: "GET" },
      { url: "/api/v1/admin/events/event-1", method: "PUT" },
      { url: "/api/v1/admin/events/event-1/publish", method: "PATCH" },
      { url: "/api/v1/admin/events/event-1/unpublish", method: "PATCH" },
      { url: "/api/v1/admin/events/event-1/archive", method: "PATCH" },
      { url: "/api/v1/admin/events/event-1", method: "DELETE" },
      { url: "/api/v1/admin/events/categories", method: "GET" },
      { url: "/api/v1/admin/events/categories", method: "POST" },
      { url: "/api/v1/admin/events/categories/category-1", method: "PUT" },
      { url: "/api/v1/admin/events/categories/category-1", method: "DELETE" },
    ]);
  });
});
