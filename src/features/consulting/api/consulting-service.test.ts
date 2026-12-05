import { afterEach, describe, expect, it, vi } from "vitest"
import { setSessionExpiredHandler } from "@/services/api/client"
import { consultingService } from "./consulting-service"
import type { EngagementRequest } from "../types"

afterEach(() => {
  setSessionExpiredHandler(null)
  vi.unstubAllGlobals()
})

function envelope<T>(data: T, message = "Success") {
  return new Response(JSON.stringify({
    success: true,
    message,
    data,
    timestamp: "2026-11-29T08:00:00Z",
  }), { status: 200, headers: { "Content-Type": "application/json" } })
}

function csrfResponse() {
  return envelope({ headerName: "X-CSRF-TOKEN", token: "csrf-value" }, "Ready")
}

describe("consultingService", () => {
  it("does not refresh or redirect for an unauthenticated public catalogue response", async () => {
    const onExpired = vi.fn()
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      status: 401,
      code: "AUTHENTICATION_REQUIRED",
      message: "Authentication is required",
    }), { status: 401, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)
    setSessionExpiredHandler(onExpired)

    await expect(consultingService.listPublicCategories()).rejects.toMatchObject({
      code: "AUTHENTICATION_REQUIRED",
    })

    expect(fetchMock).toHaveBeenCalledOnce()
    expect(onExpired).not.toHaveBeenCalled()
  })

  it("keeps only active categories and published services in public responses", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(envelope([
        { id: "active", name: "Active", slug: "active", description: null, displayOrder: 0, active: true },
        { id: "inactive", name: "Inactive", slug: "inactive", description: null, displayOrder: 1, active: false },
      ]))
      .mockResolvedValueOnce(envelope({
        content: [
          { id: "published", title: "Public service", slug: "public-service", description: "Public", published: true },
          { id: "draft", title: "Internal draft", slug: "internal-draft", description: "Private", published: false },
        ],
        page: 0,
        size: 12,
        totalElements: 2,
        totalPages: 1,
        first: true,
        last: true,
        hasNext: false,
        hasPrevious: false,
      }))
    vi.stubGlobal("fetch", fetchMock)

    const categories = await consultingService.listPublicCategories()
    const services = await consultingService.listPublicServices({ page: 0, size: 12 })

    expect(categories.map((category) => category.id)).toEqual(["active"])
    expect(services.content.map((service) => service.id)).toEqual(["published"])
    expect(services.totalElements).toBe(2)
  })

  it("rejects unpublished public service details", async () => {
    const fetchMock = vi.fn().mockResolvedValue(envelope({
      id: "draft",
      title: "Internal draft",
      slug: "internal-draft",
      description: "Private",
      published: false,
    }))
    vi.stubGlobal("fetch", fetchMock)

    await expect(consultingService.getPublicService("internal-draft")).rejects.toThrow(
      "This consultancy service is not publicly available.",
    )
  })

  it("loads the public catalogue at the consulting API prefix", async () => {
    const fetchMock = vi.fn().mockResolvedValue(envelope({
      content: [],
      page: 0,
      size: 12,
      totalElements: 0,
      totalPages: 0,
      first: true,
      last: true,
      hasNext: false,
      hasPrevious: false,
    }))
    vi.stubGlobal("fetch", fetchMock)

    await consultingService.listPublicServices({ page: 0, size: 12, categoryId: "category-1" })

    expect(String(fetchMock.mock.calls[0][0])).toMatch(
      /\/api\/v1\/public\/consulting\/services\?page=0&size=12&categoryId=category-1$/,
    )
  })

  it("keeps admin service data on the admin endpoint while public listings use the public endpoint", async () => {
    const page = (content: unknown[]) => ({
      content,
      page: 0,
      size: 12,
      totalElements: content.length,
      totalPages: 1,
      first: true,
      last: true,
      hasNext: false,
      hasPrevious: false,
    })
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(envelope(page([
        { id: "public", title: "Public service", slug: "public-service", description: "Public", published: true },
      ])))
      .mockResolvedValueOnce(envelope(page([
        { id: "public", title: "Public service", slug: "public-service", description: "Public", published: true },
        { id: "draft", title: "Admin draft", slug: "admin-draft", description: "Internal", published: false },
      ])))
    vi.stubGlobal("fetch", fetchMock)

    const publicPage = await consultingService.listPublicServices({ page: 0, size: 12 })
    const adminPage = await consultingService.listAdminServices({ page: 0, size: 12 })

    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/api\/v1\/public\/consulting\/services\?page=0&size=12$/)
    expect(String(fetchMock.mock.calls[1][0])).toMatch(/\/api\/v1\/admin\/consulting\/services\?page=0&size=12$/)
    expect(publicPage.content.map((service) => service.id)).toEqual(["public"])
    expect(adminPage.content.map((service) => service.id)).toEqual(["public", "draft"])
  })

  it("posts the engagement DTO unchanged to the existing endpoint with CSRF protection", async () => {
    const payload: EngagementRequest = {
      title: "Workforce review",
      clientOrganizationId: "550e8400-e29b-41d4-a716-446655440000",
      clientOrganizationName: "Summit Client",
      service: "Human Resource Services",
      enquiryId: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
      leadConsultantId: "123e4567-e89b-42d3-a456-426614174000",
      startDate: "2026-12-10",
      endDate: "2027-01-15",
      contractValue: 1250.75,
      progressPercentage: 25,
      status: "ACTIVE",
    }
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(csrfResponse())
      .mockResolvedValueOnce(envelope({ id: "engagement-1" }))
    vi.stubGlobal("fetch", fetchMock)

    await consultingService.createEngagement(payload)

    expect(String(fetchMock.mock.calls[1][0])).toMatch(/\/api\/v1\/admin\/consulting\/engagements$/)
    expect(fetchMock.mock.calls[1][1]).toMatchObject({
      method: "POST",
      body: JSON.stringify(payload),
      headers: expect.objectContaining({ "X-CSRF-TOKEN": "csrf-value" }),
    })
  })

  it("submits public enquiries to the existing endpoint with the supplied payload", async () => {
    const payload = {
      organizationName: "Summit Client",
      contactName: "Alex Client",
      contactEmail: "alex@example.com",
      subject: "Training enquiry",
      scopeDetails: "Service of interest: Training & Development\n\nWe need a workshop.",
      website: "",
    }
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(csrfResponse())
      .mockResolvedValueOnce(envelope({ ...payload, referenceCode: "ENQ-2026-001" }))
    vi.stubGlobal("fetch", fetchMock)

    const result = await consultingService.submitEnquiry(payload)

    expect(result.referenceCode).toBe("ENQ-2026-001")
    expect(String(fetchMock.mock.calls[1][0])).toMatch(/\/api\/v1\/public\/consulting\/enquiries$/)
    expect(fetchMock.mock.calls[1][1]).toMatchObject({
      method: "POST",
      body: JSON.stringify(payload),
    })
  })

  it("uses query parameters for enquiry review and milestone completion", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(csrfResponse())
      .mockResolvedValueOnce(envelope({ id: "enquiry-1", status: "UNDER_REVIEW" }))
      .mockResolvedValueOnce(csrfResponse())
      .mockResolvedValueOnce(envelope({ id: "milestone-1", completed: true }))
    vi.stubGlobal("fetch", fetchMock)

    await consultingService.updateEnquiry("enquiry-1", { status: "UNDER_REVIEW", reviewNotes: "Needs proposal" })

    expect(String(fetchMock.mock.calls[1][0])).toMatch(
      /\/api\/v1\/admin\/consulting\/enquiries\/enquiry-1$/,
    )
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({
      status: "UNDER_REVIEW",
      reviewNotes: "Needs proposal",
    })
  })
})
