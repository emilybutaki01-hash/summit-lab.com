import { http } from "@/services/api/client"

export interface ContactInquiryRequest {
  fullName: string
  email: string
  phone?: string
  organizationName?: string
  subject: string
  message: string
  serviceArea?: string
}

export interface ContactInquiry {
  id: string
  referenceCode: string
  status: string
}

const PUBLIC_OPTIONS = {
  skipAuthRefresh: true,
  skipSessionHandling: true,
} as const

export const contactService = {
  async submitInquiry(payload: ContactInquiryRequest): Promise<ContactInquiry> {
    const response = await http.post<ContactInquiry>("/public/contact", payload, PUBLIC_OPTIONS)
    return response.data
  },
}
