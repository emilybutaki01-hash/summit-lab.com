export type EventStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface EventCategory {
  id: string;
  name: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  categoryId: string;
  categoryName: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  venue: string;
  description: string;
  status: EventStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EventRequest {
  title: string;
  categoryId: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  description: string;
}

export interface EventPage {
  content: CalendarEvent[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface EventListQuery extends Record<string, string | number | boolean | undefined> {
  page?: number;
  size?: number;
  status?: EventStatus;
  categoryId?: string;
  search?: string;
}
