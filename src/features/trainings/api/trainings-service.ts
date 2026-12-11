import { http } from "@/services/api/client";
import type {
  Training,
  TrainingEnquiryRequest,
  TrainingFormValues,
  TrainingPage,
  TrainingRegistrationRequest,
  TrainingSession,
  TrainingStatus,
} from "../types";

const API_PREFIX = "/api/v1";
const PAGE_SIZE = 100;
const PUBLIC_OPTIONS = {
  apiPrefix: API_PREFIX,
  skipAuthRefresh: true,
  skipSessionHandling: true,
} as const;

interface TrainingRequest {
  categoryId?: string;
  departmentId?: string;
  title: string;
  summary: string;
  description: string;
  objectives: string;
  learningOutcomes: string;
  defaultDeliveryMode: TrainingFormValues["defaultDeliveryMode"];
  durationHours: number;
  fee: number | null;
  certificateAwarded: boolean;
  featured: boolean;
  published: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function unwrap(value: unknown): unknown {
  if (isRecord(value) && "data" in value) return value.data;
  return value;
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new Error(`The trainings API returned an invalid ${field}.`);
  }
  return value;
}

function optionalString(value: unknown, field: string): string {
  if (value === null || value === undefined) return "";
  return requiredString(value, field);
}

/**
 * The public DTO has existed in two compatible forms: the original contract
 * uses `published`, while newer responses may expose the publication status.
 * Keep the conversion here so the public page does not silently discard a
 * valid published programme because of a DTO representation detail.
 */
function isPublished(value: Record<string, unknown>): boolean {
  if (typeof value.published === "boolean") return value.published;
  if (value.status === "PUBLISHED") return true;
  if (value.status === "DRAFT" || value.status === "ARCHIVED") return false;
  throw new Error("The trainings API returned an invalid publication status.");
}

function normalizeTraining(value: unknown): Training {
  const record = unwrap(value);
  if (!isRecord(record)) {
    throw new Error("The trainings API returned an invalid training record.");
  }

  const id = record.id;
  if (typeof id !== "string" && typeof id !== "number") {
    throw new Error("The trainings API returned a training without an ID.");
  }
  const deliveryModes = ["ONLINE", "PHYSICAL", "HYBRID"] as const;
  if (
    typeof record.defaultDeliveryMode !== "string" ||
    !deliveryModes.includes(record.defaultDeliveryMode as (typeof deliveryModes)[number])
  ) {
    throw new Error("The trainings API returned an invalid delivery mode.");
  }
  if (typeof record.durationHours !== "number" || !Number.isFinite(record.durationHours)) {
    throw new Error("The trainings API returned an invalid training duration.");
  }
  const published = isPublished(record);
  if (record.fee !== null && record.fee !== undefined && typeof record.fee !== "number") {
    throw new Error("The trainings API returned an invalid training fee.");
  }

  return {
    id: String(id),
    slug: optionalString(record.slug, "slug") || undefined,
    categoryId: optionalString(record.categoryId, "category ID") || undefined,
    departmentId: optionalString(record.departmentId, "department ID") || undefined,
    title: requiredString(record.title, "title"),
    shortDescription: optionalString(record.summary, "summary"),
    description: requiredString(record.description, "description"),
    objectives: optionalString(record.objectives, "objectives"),
    learningOutcomes: optionalString(record.learningOutcomes, "learning outcomes"),
    defaultDeliveryMode: record.defaultDeliveryMode as Training["defaultDeliveryMode"],
    durationHours: record.durationHours,
    fee: typeof record.fee === "number" ? record.fee : null,
    certificateAwarded: record.certificateAwarded === true,
    featured: record.featured === true,
    status: published ? "PUBLISHED" : "DRAFT",
    categoryName: optionalString(record.categoryName, "category name"),
  };
}

function nullableString(value: unknown, field: string): string | null {
  if (value === null || value === undefined) return null;
  return requiredString(value, field);
}

function normalizeSession(value: unknown): TrainingSession {
  if (!isRecord(value)) {
    throw new Error("The trainings API returned an invalid session.");
  }
  const requiredFields = [
    "id",
    "programmeId",
    "programmeTitle",
    "programmeDescription",
    "sessionCode",
    "cohortTitle",
    "startsAt",
    "endsAt",
  ] as const;
  for (const field of requiredFields) requiredString(value[field], field);

  const deliveryModes = ["ONLINE", "PHYSICAL", "HYBRID"] as const;
  const sessionStatuses = [
    "SCHEDULED",
    "OPEN_FOR_REGISTRATION",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
  ] as const;
  if (
    typeof value.deliveryMode !== "string" ||
    !deliveryModes.includes(value.deliveryMode as (typeof deliveryModes)[number]) ||
    typeof value.status !== "string" ||
    !sessionStatuses.includes(value.status as (typeof sessionStatuses)[number]) ||
    typeof value.durationMinutes !== "number" ||
    typeof value.maxCapacity !== "number" ||
    typeof value.enrolledCount !== "number"
  ) {
    throw new Error("The trainings API returned invalid session details.");
  }

  return {
    id: requiredString(value.id, "session ID"),
    programmeId: requiredString(value.programmeId, "programme ID"),
    programmeTitle: requiredString(value.programmeTitle, "programme title"),
    programmeCategoryId: nullableString(value.programmeCategoryId, "programme category ID"),
    programmeCategoryName: nullableString(value.programmeCategoryName, "programme category name"),
    programmeDescription: requiredString(value.programmeDescription, "programme description"),
    sessionCode: requiredString(value.sessionCode, "session code"),
    cohortTitle: requiredString(value.cohortTitle, "cohort title"),
    facilitatorId: nullableString(value.facilitatorId, "facilitator ID"),
    facilitatorUsername: nullableString(value.facilitatorUsername, "facilitator name"),
    deliveryMode: value.deliveryMode as TrainingSession["deliveryMode"],
    venue: nullableString(value.venue, "venue"),
    meetingLink: nullableString(value.meetingLink, "meeting link"),
    startsAt: requiredString(value.startsAt, "session start date"),
    endsAt: requiredString(value.endsAt, "session end date"),
    durationMinutes: value.durationMinutes,
    maxCapacity: value.maxCapacity,
    enrolledCount: value.enrolledCount,
    status: value.status as TrainingSession["status"],
  };
}

function normalizePage(value: unknown): TrainingPage {
  const page = unwrap(value);
  if (!isRecord(page) || !Array.isArray(page.content)) {
    throw new Error("The trainings API returned an invalid programme page.");
  }
  const totalPages = page.totalPages;
  if (typeof totalPages !== "number" || !Number.isInteger(totalPages) || totalPages < 0) {
    throw new Error("The trainings API returned invalid pagination metadata.");
  }
  return {
    content: page.content.map(normalizeTraining),
    totalPages,
  };
}

async function listPages(path: string, publicRequest: boolean): Promise<Training[]> {
  const trainings: Training[] = [];
  let pageNumber = 0;
  let totalPages = 1;

  do {
    const options = {
      apiPrefix: API_PREFIX,
      query: { page: pageNumber, size: PAGE_SIZE, sort: "title,asc" },
      ...(publicRequest ? PUBLIC_OPTIONS : {}),
    };
    const response = await http.get<unknown>(path, options);
    const result = normalizePage(response);
    trainings.push(...result.content);
    totalPages = result.totalPages;
    pageNumber += 1;
  } while (pageNumber < totalPages);

  return trainings;
}

function toRequest(values: TrainingFormValues): TrainingRequest {
  return {
    ...(values.categoryId ? { categoryId: values.categoryId } : {}),
    ...(values.departmentId ? { departmentId: values.departmentId } : {}),
    title: values.title,
    summary: values.shortDescription,
    description: values.description,
    objectives: values.objectives,
    learningOutcomes: values.learningOutcomes,
    defaultDeliveryMode: values.defaultDeliveryMode,
    durationHours: values.durationHours,
    fee: values.fee,
    certificateAwarded: values.certificateAwarded,
    featured: values.featured,
    published: values.status === "PUBLISHED",
  };
}

export const trainingsService = {
  async listPublicCategories(): Promise<Array<{ id: string; name: string; slug: string; description?: string; displayOrder: number; active: boolean }>> {
    const response = await http.get<unknown>("/public/training/categories", PUBLIC_OPTIONS)
    const value = unwrap(response)
    if (!Array.isArray(value)) throw new Error("The trainings API returned an invalid category list.")
    return value as Array<{ id: string; name: string; slug: string; description?: string; displayOrder: number; active: boolean }>
  },
  async getPublic(slug: string): Promise<Training> {
    const response = await http.get<unknown>(
      `/public/training/programmes/${encodeURIComponent(slug)}`,
      PUBLIC_OPTIONS,
    )
    const training = normalizeTraining(response)
    if (training.status !== "PUBLISHED") {
      throw new Error("The trainings API returned an unpublished programme.")
    }
    return training
  },
  async listUpcomingSessions(): Promise<TrainingSession[]> {
    const response = await http.get<unknown[]>("/public/training/sessions/upcoming", PUBLIC_OPTIONS)
    const sessions = unwrap(response);
    if (!Array.isArray(sessions)) {
      throw new Error("The trainings API returned an invalid upcoming session list.");
    }
    return sessions.map(normalizeSession);
  },
  async register(payload: TrainingRegistrationRequest): Promise<unknown> {
    const response = await http.post<unknown>("/public/training/registrations", payload, PUBLIC_OPTIONS)
    return unwrap(response)
  },
  async submitEnquiry(payload: TrainingEnquiryRequest): Promise<unknown> {
    const response = await http.post<unknown>("/public/training/enquiries", payload, PUBLIC_OPTIONS)
    return unwrap(response)
  },
  async createCategory(payload: { name: string; description?: string; displayOrder?: number; active?: boolean }): Promise<unknown> {
    const response = await http.post<unknown>("/admin/training/categories", payload, { apiPrefix: API_PREFIX })
    return unwrap(response)
  },
  async listSessions(programmeId: string, page = 0, size = 20): Promise<unknown> {
    const response = await http.get<unknown>(
      `/admin/training/programmes/${encodeURIComponent(programmeId)}/sessions`,
      { apiPrefix: API_PREFIX, query: { page, size } },
    )
    return unwrap(response)
  },
  async createSession(payload: unknown): Promise<unknown> {
    const response = await http.post<unknown>("/admin/training/sessions", payload, { apiPrefix: API_PREFIX })
    return unwrap(response)
  },
  async listEnrolments(sessionId: string, page = 0, size = 30): Promise<unknown> {
    const response = await http.get<unknown>(
      `/admin/training/sessions/${encodeURIComponent(sessionId)}/enrolments`,
      { apiPrefix: API_PREFIX, query: { page, size } },
    )
    return unwrap(response)
  },
  async recordAttendance(enrolmentId: string, payload: { attended: boolean; attendancePercentage?: number; completed?: boolean; status?: string }): Promise<unknown> {
    const response = await http.patch<unknown>(
      `/admin/training/enrolments/${encodeURIComponent(enrolmentId)}/attendance`,
      undefined,
      { apiPrefix: API_PREFIX, query: {
        attended: payload.attended,
        attendancePercentage: payload.attendancePercentage ?? 100,
        completed: payload.completed ?? false,
        ...(payload.status ? { status: payload.status } : {}),
      } },
    )
    return unwrap(response)
  },
  async listEnquiries(query?: Record<string, string | number | undefined>): Promise<unknown> {
    const response = await http.get<unknown>("/admin/training/enquiries", {
      apiPrefix: API_PREFIX,
      query,
    })
    return unwrap(response)
  },
  async updateEnquiry(enquiryId: string, query: Record<string, string | undefined>): Promise<unknown> {
    const response = await http.patch<unknown>(
      `/admin/training/enquiries/${encodeURIComponent(enquiryId)}`,
      undefined,
      { apiPrefix: API_PREFIX, query },
    )
    return unwrap(response)
  },
  async list(search?: string, status?: TrainingStatus): Promise<Training[]> {
    const records = await listPages("/admin/training/programmes", false);
    const normalizedSearch = search?.trim().toLocaleLowerCase();
    return records.filter((training) =>
      (status === undefined || training.status === status) &&
      (!normalizedSearch ||
        training.title.toLocaleLowerCase().includes(normalizedSearch) ||
        training.shortDescription.toLocaleLowerCase().includes(normalizedSearch)),
    );
  },

  async listPublic(): Promise<Training[]> {
    const records = await listPages("/public/training/programmes", true);
    return records.filter((training) => training.status === "PUBLISHED");
  },

  async get(id: string): Promise<Training> {
    const training = (await this.list()).find((record) => record.id === id);
    if (!training) throw new Error("The training programme could not be found.");
    return training;
  },

  async create(values: TrainingFormValues): Promise<Training> {
    const response = await http.post<unknown>(
      "/admin/training/programmes",
      toRequest(values),
      { apiPrefix: API_PREFIX },
    );
    return normalizeTraining(response);
  },

  async update(id: string, values: TrainingFormValues): Promise<Training> {
    const response = await http.put<unknown>(
      `/admin/training/programmes/${encodeURIComponent(id)}`,
      toRequest(values),
      { apiPrefix: API_PREFIX },
    );
    return normalizeTraining(response);
  },

};
