import { describe, expect, it } from "vitest"
import { INITIAL_VALUES, validateField, validateForm } from "./validation"

describe("contact enquiry validation", () => {
  it("rejects whitespace-only required fields and unsupported services", () => {
    const errors = validateForm({
      ...INITIAL_VALUES,
      fullName: "   ",
      email: "name@example.com",
      service: "Unlisted service",
      subject: "Consulting",
      message: "We need support.",
    })

    expect(errors.fullName).toBe("Enter your full name.")
    expect(errors.service).toBe("Select a service from the list.")
  })

  it("accepts a valid optional phone number and a message at the minimum length", () => {
    const values = {
      ...INITIAL_VALUES,
      fullName: "A. Client",
      email: "client@example.com",
      phone: "+254 700 000 000",
      service: "Consultancy",
      subject: "Project enquiry",
      message: "Need support",
    }

    expect(validateField("phone", values)).toBeUndefined()
    expect(validateField("message", values)).toBeUndefined()
    expect(validateForm(values)).toEqual({})
  })
})
