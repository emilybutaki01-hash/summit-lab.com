import { describe, expect, it } from "vitest"
import { engagementRequestFromForm } from "./engagement-request"

const clientOrganizationId = "550e8400-e29b-41d4-a716-446655440000"
const enquiryId = "d9428888-122b-4a43-9a9c-9a4f3e7d2a10"
const leadConsultantId = "7c9e6679-7425-40de-944b-e07fc1f90ae7"
const departmentId = "123e4567-e89b-42d3-a456-426614174000"

function formWith(overrides: Record<string, string> = {}) {
  const form = new FormData()
  Object.entries({
    title: "Workforce review",
    clientOrganizationId,
    clientOrganizationName: "Summit Client",
    service: "Human Resource Services",
    enquiryId,
    departmentId,
    leadConsultantId,
    startDate: "2026-12-10",
    endDate: "2027-01-15",
    contractValue: "1250.75",
    progressPercentage: "25",
    status: "ACTIVE",
    ...overrides,
  }).forEach(([key, value]) => form.set(key, value))
  return form
}

describe("engagementRequestFromForm", () => {
  it("maps fields to the backend DTO with UUIDs, date-only strings and numeric values", () => {
    expect(engagementRequestFromForm(formWith())).toEqual({
      title: "Workforce review",
      clientOrganizationId,
      clientOrganizationName: "Summit Client",
      service: "Human Resource Services",
      enquiryId,
      departmentId,
      leadConsultantId,
      startDate: "2026-12-10",
      endDate: "2027-01-15",
      contractValue: 1250.75,
      progressPercentage: 25,
      status: "ACTIVE",
    })
  })

  it("omits blank optional UUID fields while preserving required values and zero progress", () => {
    expect(engagementRequestFromForm(formWith({
      departmentId: "",
      enquiryId: "",
      leadConsultantId: "",
      progressPercentage: "0",
    }))).toEqual({
      title: "Workforce review",
      clientOrganizationId,
      clientOrganizationName: "Summit Client",
      service: "Human Resource Services",
      startDate: "2026-12-10",
      endDate: "2027-01-15",
      contractValue: 1250.75,
      progressPercentage: 0,
      status: "ACTIVE",
    })
  })

  it("requires both dates and a decimal contract value", () => {
    expect(() => engagementRequestFromForm(formWith({ startDate: "" })))
      .toThrow("Start date must use the yyyy-MM-dd format.")
    expect(() => engagementRequestFromForm(formWith({ endDate: "" })))
      .toThrow("End date must use the yyyy-MM-dd format.")
    expect(() => engagementRequestFromForm(formWith({ contractValue: "" })))
      .toThrow("Contract value is required.")
  })

  it("requires a service because the backend request DTO requires a String", () => {
    expect(() => engagementRequestFromForm(formWith({ service: "" })))
      .toThrow("Service is required.")
  })

  it("rejects malformed UUIDs, invalid dates and non-integer progress", () => {
    expect(() => engagementRequestFromForm(formWith({ clientOrganizationId: "not-a-uuid" })))
      .toThrow("Client organization UUID must be a valid UUID.")
    expect(() => engagementRequestFromForm(formWith({ enquiryId: "not-a-uuid" })))
      .toThrow("Enquiry UUID must be a valid UUID.")
    expect(() => engagementRequestFromForm(formWith({ leadConsultantId: "not-a-uuid" })))
      .toThrow("Lead consultant UUID must be a valid UUID.")
    expect(() => engagementRequestFromForm(formWith({ startDate: "2026-02-30" })))
      .toThrow("Start date must use the yyyy-MM-dd format.")
    expect(() => engagementRequestFromForm(formWith({ progressPercentage: "25.5" })))
      .toThrow("Progress must be a whole number between 0 and 100.")
  })
})
