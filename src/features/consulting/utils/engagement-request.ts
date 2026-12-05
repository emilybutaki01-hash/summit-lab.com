import type { EngagementRequest, EngagementStatus } from "../types"

const engagementStatuses: EngagementStatus[] = [
  "PLANNED",
  "ACTIVE",
  "ON_HOLD",
  "COMPLETED",
  "CANCELLED",
]

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const isUuid = (value: string) => uuidPattern.test(value)

function requiredText(form: FormData, name: string, label: string): string {
  const value = String(form.get(name) ?? "").trim()
  if (!value) throw new Error(`${label} is required.`)
  return value
}

function optionalUuid(form: FormData, name: string, label: string): string | undefined {
  const value = String(form.get(name) ?? "").trim()
  if (!value) return undefined
  if (!isUuid(value)) throw new Error(`${label} must be a valid UUID.`)
  return value
}

function requiredDate(form: FormData, name: string, label: string): string {
  const value = String(form.get(name) ?? "").trim()
  const date = new Date(`${value}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error(`${label} must use the yyyy-MM-dd format.`)
  }
  return value
}

export function engagementRequestFromForm(form: FormData): EngagementRequest {
  const clientOrganizationId = requiredText(form, "clientOrganizationId", "Client organization UUID")
  if (!isUuid(clientOrganizationId)) {
    throw new Error("Client organization UUID must be a valid UUID.")
  }

  const contractValueText = requiredText(form, "contractValue", "Contract value")
  const contractValue = Number(contractValueText)
  if (!Number.isFinite(contractValue) || contractValue < 0) {
    throw new Error("Contract value must be a non-negative decimal number.")
  }

  const progressText = String(form.get("progressPercentage") ?? "").trim()
  const progressPercentage = progressText ? Number(progressText) : 0
  if (!Number.isInteger(progressPercentage) || progressPercentage < 0 || progressPercentage > 100) {
    throw new Error("Progress must be a whole number between 0 and 100.")
  }

  const status = String(form.get("status") ?? "")
  if (!engagementStatuses.includes(status as EngagementStatus)) {
    throw new Error("Select a valid engagement status.")
  }

  const enquiryId = optionalUuid(form, "enquiryId", "Enquiry UUID")
  const leadConsultantId = optionalUuid(form, "leadConsultantId", "Lead consultant UUID")
  const departmentId = optionalUuid(form, "departmentId", "Department UUID")
  const startDate = requiredDate(form, "startDate", "Start date")
  const endDate = requiredDate(form, "endDate", "End date")

  return {
    title: requiredText(form, "title", "Title"),
    clientOrganizationId,
    clientOrganizationName: requiredText(form, "clientOrganizationName", "Client organization name"),
    service: requiredText(form, "service", "Service"),
    ...(enquiryId ? { enquiryId } : {}),
    ...(departmentId ? { departmentId } : {}),
    ...(leadConsultantId ? { leadConsultantId } : {}),
    startDate,
    endDate,
    contractValue,
    progressPercentage,
    status: status as EngagementStatus,
  }
}
