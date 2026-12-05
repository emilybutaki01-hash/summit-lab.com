import { afterEach, describe, expect, it, vi } from "vitest"
import { http } from "@/services/api/client"
import { contactService } from "./contact-service"

afterEach(() => {
  vi.restoreAllMocks()
})

describe("public contact API contract", () => {
  it("submits the ContactInquiryRequest to the public contact endpoint", async () => {
    const post = vi.spyOn(http, "post").mockResolvedValue({
      data: { id: "inquiry-1", referenceCode: "REF-1", status: "NEW" },
    } as never)
    const payload = {
      fullName: "A. Person",
      email: "person@example.test",
      subject: "Consultancy",
      message: "I would like to know more.",
      serviceArea: "CONSULTING",
    }

    await expect(contactService.submitInquiry(payload)).resolves.toMatchObject({
      referenceCode: "REF-1",
    })
    expect(post).toHaveBeenCalledWith("/public/contact", payload, {
      skipAuthRefresh: true,
      skipSessionHandling: true,
    })
  })
})
