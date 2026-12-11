import { http } from "@/services/api/client";
import type {
  CalendarEvent,
  EventCategory,
  EventListQuery,
  EventPage,
  EventRequest,
  EventStatus,
} from "../types";

const eventStatuses: EventStatus[] = ["DRAFT", "PUBLISHED", "ARCHIVED"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredString(value: Record<string, unknown>, field: string) {
  const fieldValue = value[field];
  if (typeof fieldValue !== "string") {
    throw new Error(`The events API returned an invalid ${field}.`);
  }
  return fieldValue;
}

function isEventStatus(value: string): value is EventStatus {
  return eventStatuses.some((status) => status === value);
}

function readEvent(value: unknown): CalendarEvent {
  if (!isRecord(value)) throw new Error("The events API returned an invalid event.");
  const statusValue = requiredString(value, "status");
  if (!isEventStatus(statusValue)) {
    throw new Error("The events API returned an invalid event status.");
  }
  if (typeof value.durationMinutes !== "number" || !Number.isFinite(value.durationMinutes)) {
    throw new Error("The events API returned invalid event status or duration.");
  }
  if (value.publishedAt !== null && typeof value.publishedAt !== "string") {
    throw new Error("The events API returned an invalid publication date.");
  }

  return {
    id: requiredString(value, "id"),
    title: requiredString(value, "title"),
    categoryId: requiredString(value, "categoryId"),
    categoryName: requiredString(value, "categoryName"),
    eventDate: requiredString(value, "eventDate"),
    startTime: requiredString(value, "startTime"),
    endTime: requiredString(value, "endTime"),
    durationMinutes: value.durationMinutes,
    venue: requiredString(value, "venue"),
    description: requiredString(value, "description"),
    status: statusValue,
    publishedAt: value.publishedAt === null ? null : requiredString(value, "publishedAt"),
    createdAt: requiredString(value, "createdAt"),
    updatedAt: requiredString(value, "updatedAt"),
  };
}

function readCategory(value: unknown): EventCategory {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.name !== "string"
  ) {
    throw new Error("The events API returned an invalid event category.");
  }
  return { id: value.id, name: value.name };
}

function readPage(value: unknown): EventPage {
  if (
    !isRecord(value) ||
    !Array.isArray(value.content) ||
    typeof value.page !== "number" ||
    typeof value.size !== "number" ||
    typeof value.totalElements !== "number" ||
    typeof value.totalPages !== "number" ||
    typeof value.first !== "boolean" ||
    typeof value.last !== "boolean"
  ) {
    throw new Error("The events API returned an invalid event page.");
  }
  return {
    content: value.content.map(readEvent),
    page: value.page,
    size: value.size,
    totalElements: value.totalElements,
    totalPages: value.totalPages,
    first: value.first,
    last: value.last,
  };
}

const eventPath = "/admin/events";

export const eventsService = {
  async listPublic(query: { page?: number; size?: number; categoryId?: string; search?: string } = {}) {
    const response = await http.get<EventPage>("/public/events", {
      skipAuthRefresh: true,
      skipSessionHandling: true,
      query: { page: query.page ?? 0, size: query.size ?? 12, categoryId: query.categoryId, search: query.search },
    });
    return readPage(response.data);
  },

  async listAllPublic(): Promise<CalendarEvent[]> {
    const firstPage = await eventsService.listPublic({ page: 0, size: 100 });
    if (firstPage.totalPages <= 1) return firstPage.content;
    const pages = await Promise.all(
      Array.from({ length: firstPage.totalPages - 1 }, (_, index) =>
        eventsService.listPublic({ page: index + 1, size: 100 }),
      ),
    );
    return [firstPage.content, ...pages.map((page) => page.content)].flat();
  },

  async getPublic(id: string): Promise<CalendarEvent> {
    const response = await http.get<CalendarEvent>(
      `/public/events/${encodeURIComponent(id)}`,
      { skipAuthRefresh: true, skipSessionHandling: true },
    );
    return readEvent(response.data);
  },

  async listPublicCategories(): Promise<EventCategory[]> {
    const response = await http.get<unknown[]>("/public/events/categories", {
      skipAuthRefresh: true,
      skipSessionHandling: true,
    });
    if (!Array.isArray(response.data)) {
      throw new Error("The events API returned an invalid category list.");
    }
    return response.data.map(readCategory);
  },

  async listAdmin(query: EventListQuery = {}): Promise<EventPage> {
    const response = await http.get<EventPage>(eventPath, { query });
    return readPage(response.data);
  },

  async getAdmin(id: string): Promise<CalendarEvent> {
    const response = await http.get<CalendarEvent>(`${eventPath}/${encodeURIComponent(id)}`);
    return readEvent(response.data);
  },

  async create(payload: EventRequest): Promise<CalendarEvent> {
    const response = await http.post<CalendarEvent>(eventPath, payload);
    return readEvent(response.data);
  },

  async update(id: string, payload: EventRequest): Promise<CalendarEvent> {
    const response = await http.put<CalendarEvent>(`${eventPath}/${encodeURIComponent(id)}`, payload);
    return readEvent(response.data);
  },

  async publish(id: string): Promise<CalendarEvent> {
    const response = await http.patch<CalendarEvent>(`${eventPath}/${encodeURIComponent(id)}/publish`);
    return readEvent(response.data);
  },

  async unpublish(id: string): Promise<CalendarEvent> {
    const response = await http.patch<CalendarEvent>(`${eventPath}/${encodeURIComponent(id)}/unpublish`);
    return readEvent(response.data);
  },

  async archive(id: string): Promise<CalendarEvent> {
    const response = await http.patch<CalendarEvent>(`${eventPath}/${encodeURIComponent(id)}/archive`);
    return readEvent(response.data);
  },

  async delete(id: string): Promise<void> {
    await http.delete<void>(`${eventPath}/${encodeURIComponent(id)}`);
  },

  async listAdminCategories(): Promise<EventCategory[]> {
    const response = await http.get<unknown[]>(`${eventPath}/categories`);
    if (!Array.isArray(response.data)) {
      throw new Error("The events API returned an invalid category list.");
    }
    return response.data.map(readCategory);
  },

  async createCategory(name: string): Promise<EventCategory> {
    const response = await http.post<EventCategory>(`${eventPath}/categories`, { name });
    return readCategory(response.data);
  },

  async updateCategory(id: string, name: string): Promise<EventCategory> {
    const response = await http.put<EventCategory>(
      `${eventPath}/categories/${encodeURIComponent(id)}`,
      { name },
    );
    return readCategory(response.data);
  },

  async deleteCategory(id: string): Promise<void> {
    await http.delete<void>(`${eventPath}/categories/${encodeURIComponent(id)}`);
  },
};
