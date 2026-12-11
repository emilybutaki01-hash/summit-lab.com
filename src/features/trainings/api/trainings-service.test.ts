import { afterEach, describe, expect, it, vi } from "vitest";
import { setSessionExpiredHandler } from "@/services/api/client";
import { trainingsService } from "./trainings-service";

afterEach(() => {
  setSessionExpiredHandler(null);
  vi.unstubAllGlobals();
});

const programme = {
  id: "c62407ca-995f-4164-8158-0668f56db591",
  slug: "public-training",
  categoryId: "c44c7e21-544c-4c33-aa7d-13b9d1c01021",
  departmentId: "39a2bb33-f3a1-4fa2-b019-7b6dc9082e10",
  title: "Public training",
  summary: "A short introduction",
  description: "Training details",
  objectives: "Build practical skills",
  learningOutcomes: "Apply the method",
  defaultDeliveryMode: "HYBRID",
  durationHours: 8,
  fee: 1200,
  certificateAwarded: true,
  featured: false,
  published: true,
  categoryName: "Leadership",
};

function envelope(data: unknown) {
  return new Response(JSON.stringify({ success: true, data }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

function programmePage(content: unknown[], page = 0, totalPages = 1) {
  return envelope({
    content,
    page,
    size: 100,
    totalElements: content.length,
    totalPages,
    first: page === 0,
    last: page === totalPages - 1,
  });
}

function csrfResponse() {
  return envelope({ headerName: "X-XSRF-TOKEN", token: "csrf-value" });
}

describe("trainingsService", () => {
  it("loads all public programme pages from the public endpoint and excludes drafts", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(programmePage([
        programme,
        { ...programme, id: "draft", title: "Draft training", published: false },
      ], 0, 2))
      .mockResolvedValueOnce(programmePage([
        { ...programme, id: "archived", title: "Unpublished training", published: false },
      ], 1, 2));
    vi.stubGlobal("fetch", fetchMock);

    const trainings = await trainingsService.listPublic();

    expect(String(fetchMock.mock.calls[0][0])).toMatch(
      /\/api\/v1\/public\/training\/programmes\?page=0&size=100&sort=title%2Casc$/,
    );
    expect(String(fetchMock.mock.calls[1][0])).toMatch(/[?&]page=1(?:&|$)/);
    expect(trainings).toHaveLength(1);
    expect(trainings[0]).toMatchObject({
      id: programme.id,
      shortDescription: programme.summary,
      status: "PUBLISHED",
      durationHours: 8,
      categoryName: "Leadership",
    });
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ credentials: "include" });
  });

  it("does not refresh or redirect for a 401 from the public programmes endpoint", async () => {
    const onExpired = vi.fn();
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({
        status: 401,
        code: "AUTHENTICATION_REQUIRED",
        message: "Authentication is required",
      }), { status: 401, headers: { "Content-Type": "application/json" } }),
    );
    vi.stubGlobal("fetch", fetchMock);
    setSessionExpiredHandler(onExpired);

    await expect(trainingsService.listPublic()).rejects.toMatchObject({
      code: "AUTHENTICATION_REQUIRED",
    });

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(onExpired).not.toHaveBeenCalled();
  });

  it("loads public programme details by slug and rejects unpublished records", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(envelope(programme))
      .mockResolvedValueOnce(envelope({ ...programme, published: false }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(trainingsService.getPublic("public-programme")).resolves.toMatchObject({
      id: programme.id,
      status: "PUBLISHED",
    });
    await expect(trainingsService.getPublic("draft-programme")).rejects.toThrow(
      "The trainings API returned an unpublished programme.",
    );

    expect(String(fetchMock.mock.calls[0][0])).toMatch(
      /\/api\/v1\/public\/training\/programmes\/public-programme$/,
    );
    expect(String(fetchMock.mock.calls[1][0])).toMatch(
      /\/api\/v1\/public\/training\/programmes\/draft-programme$/,
    );
  });

  it("normalizes the updated upcoming session response and submits the documented registration body", async () => {
    const session = {
      id: "session-1",
      programmeId: programme.id,
      programmeTitle: programme.title,
      programmeCategoryId: programme.categoryId,
      programmeCategoryName: programme.categoryName,
      programmeDescription: programme.description,
      sessionCode: "SES-1234ABCD",
      cohortTitle: "August Cohort",
      facilitatorId: null,
      facilitatorUsername: null,
      deliveryMode: "PHYSICAL",
      venue: "Main Hall",
      meetingLink: null,
      startsAt: "2026-08-10T09:00:00Z",
      endsAt: "2026-08-10T12:30:00Z",
      durationMinutes: 210,
      maxCapacity: 30,
      enrolledCount: 0,
      status: "OPEN_FOR_REGISTRATION",
    };
    const payload = {
      sessionId: session.id,
      participantName: "Alex Client",
      participantEmail: "alex@example.com",
      participantPhone: "555-0100",
      organizationName: "Summit Client",
      jobTitle: "Manager",
      notes: "Please share access details.",
    };
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(envelope([session]))
      .mockResolvedValueOnce(csrfResponse())
      .mockResolvedValueOnce(envelope({ id: "enrolment-1" }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(trainingsService.listUpcomingSessions()).resolves.toMatchObject([
      { durationMinutes: 210, programmeCategoryName: "Leadership", venue: "Main Hall" },
    ]);
    await trainingsService.register(payload);

    expect(String(fetchMock.mock.calls[0][0])).toMatch(
      /\/api\/v1\/public\/training\/sessions\/upcoming$/,
    );
    expect(String(fetchMock.mock.calls[2][0])).toMatch(
      /\/api\/v1\/public\/training\/registrations$/,
    );
    expect(JSON.parse(String(fetchMock.mock.calls[2][1]?.body))).toEqual(payload);
  });

  it("recognizes the status-shaped publication field returned by public DTOs", async () => {
    const fetchMock = vi.fn().mockResolvedValue(programmePage([
      { ...programme, published: undefined, status: "PUBLISHED" },
      { ...programme, id: "archived", published: undefined, status: "ARCHIVED" },
    ]));
    vi.stubGlobal("fetch", fetchMock);

    await expect(trainingsService.listPublic()).resolves.toMatchObject([
      { id: programme.id, status: "PUBLISHED" },
    ]);
  });

  it("fetches every protected admin page and keeps drafts visible in management", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(programmePage([programme], 0, 2))
      .mockResolvedValueOnce(programmePage([
        { ...programme, id: "draft", title: "Draft training", published: false },
      ], 1, 2));
    vi.stubGlobal("fetch", fetchMock);

    const trainings = await trainingsService.list();

    expect(String(fetchMock.mock.calls[0][0])).toMatch(
      /\/api\/v1\/admin\/training\/programmes\?page=0&size=100&sort=title%2Casc$/,
    );
    expect(trainings.map((item) => item.status)).toEqual(["PUBLISHED", "DRAFT"]);
  });

  it("saves programmes using the existing create and update contracts", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(csrfResponse())
      .mockResolvedValueOnce(envelope(programme))
      .mockResolvedValueOnce(csrfResponse())
      .mockResolvedValueOnce(envelope({ ...programme, title: "Updated training" }));
    vi.stubGlobal("fetch", fetchMock);

    const values = {
      categoryId: programme.categoryId,
      departmentId: programme.departmentId,
      title: programme.title,
      shortDescription: programme.summary,
      description: programme.description,
      objectives: programme.objectives,
      learningOutcomes: programme.learningOutcomes,
      defaultDeliveryMode: "HYBRID" as const,
      durationHours: 8,
      fee: 1200,
      certificateAwarded: true,
      featured: false,
      status: "PUBLISHED" as const,
    };

    await trainingsService.create(values);
    await trainingsService.update(programme.id, { ...values, title: "Updated training" });

    expect(String(fetchMock.mock.calls[1][0])).toMatch(/\/api\/v1\/admin\/training\/programmes$/);
    expect(String(fetchMock.mock.calls[3][0])).toMatch(
      new RegExp(`/api/v1/admin/training/programmes/${programme.id}$`),
    );
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({
      categoryId: programme.categoryId,
      departmentId: programme.departmentId,
      title: programme.title,
      summary: programme.summary,
      description: programme.description,
      objectives: programme.objectives,
      learningOutcomes: programme.learningOutcomes,
      defaultDeliveryMode: "HYBRID",
      durationHours: 8,
      fee: 1200,
      certificateAwarded: true,
      featured: false,
      published: true,
    });
    expect(new Headers(fetchMock.mock.calls[1][1]?.headers).get("X-XSRF-TOKEN")).toBe("csrf-value");
  });
});
