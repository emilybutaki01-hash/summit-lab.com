import { http } from "@/services/api/client"
import type { QueryParams } from "@/services/api/types"
import type {
  ConsultingCategory,
  ConsultingDeliverable,
  ConsultingEngagement,
  ConsultingEnquiry,
  ConsultingMilestone,
  ConsultingNote,
  ConsultingPage,
  ConsultingProject,
  ConsultingService,
  ConsultingSummary,
  EngagementConversionRequest,
  EngagementRequest,
  EnquiryRequest,
  ProjectRequest,
  ServiceRequest,
} from "../types"

const PUBLIC_PREFIX = "/api/v1"
const PUBLIC_OPTIONS = {
  apiPrefix: PUBLIC_PREFIX,
  skipAuthRefresh: true,
  skipSessionHandling: true,
} as const

function unwrap<T>(response: { data: T }): T {
  return response.data
}

export const consultingService = {
  listPublicCategories: async () => {
    const response = await http.get<ConsultingCategory[]>("/public/consulting/categories", PUBLIC_OPTIONS)
    return unwrap(response).filter((category) => category.active)
  },
  listPublicServices: async (query?: QueryParams) => {
    const response = await http.get<ConsultingPage<ConsultingService>>("/public/consulting/services", {
      ...PUBLIC_OPTIONS,
      query,
    })
    const page = unwrap(response)
    return {
      ...page,
      content: page.content.filter((service) => service.published),
    }
  },
  listAllPublicServices: async () => {
    const firstPage = await consultingService.listPublicServices({ page: 0, size: 100 })
    if (firstPage.totalPages <= 1) return firstPage.content
    const remainingPages = await Promise.all(
      Array.from({ length: firstPage.totalPages - 1 }, (_, index) =>
        consultingService.listPublicServices({ page: index + 1, size: 100 }),
      ),
    )
    return [firstPage.content, ...remainingPages.map((page) => page.content)].flat()
  },
  getPublicService: async (slug: string) => {
    const response = await http.get<ConsultingService>(`/public/consulting/services/${encodeURIComponent(slug)}`, {
      ...PUBLIC_OPTIONS,
    })
    const service = unwrap(response)
    if (!service.published) {
      throw new Error("This consultancy service is not publicly available.")
    }
    return service
  },
  submitEnquiry: async (payload: EnquiryRequest) => {
    const response = await http.post<ConsultingEnquiry>("/public/consulting/enquiries", payload, PUBLIC_OPTIONS)
    return unwrap(response)
  },

  createCategory: async (payload: { name: string; description?: string; displayOrder?: number; active?: boolean }) => {
    const response = await http.post<ConsultingCategory>("/admin/consulting/categories", payload)
    return unwrap(response)
  },
  listAdminCategories: async () => {
    const response = await http.get<ConsultingCategory[]>("/admin/consulting/categories")
    return unwrap(response)
  },
  updateCategory: async (id: string, payload: { name: string; description?: string; displayOrder?: number; active?: boolean }) => {
    const response = await http.put<ConsultingCategory>(`/admin/consulting/categories/${encodeURIComponent(id)}`, payload)
    return unwrap(response)
  },
  listAdminServices: async (query?: QueryParams) => {
    const response = await http.get<ConsultingPage<ConsultingService>>("/admin/consulting/services", { query })
    return unwrap(response)
  },
  createService: async (payload: ServiceRequest) => {
    const response = await http.post<ConsultingService>("/admin/consulting/services", payload)
    return unwrap(response)
  },
  updateService: async (id: string, payload: ServiceRequest) => {
    const response = await http.put<ConsultingService>(`/admin/consulting/services/${encodeURIComponent(id)}`, payload)
    return unwrap(response)
  },

  listEnquiries: async (query?: QueryParams) => {
    const response = await http.get<ConsultingPage<ConsultingEnquiry>>("/admin/consulting/enquiries", { query })
    return unwrap(response)
  },
  updateEnquiry: async (id: string, payload: { status?: string; assignedToId?: string; departmentId?: string; reviewNotes?: string }) => {
    const response = await http.patch<ConsultingEnquiry>(
      `/admin/consulting/enquiries/${encodeURIComponent(id)}`,
      payload,
    )
    return unwrap(response)
  },
  convertEnquiry: async (id: string, payload: EngagementConversionRequest) => {
    const response = await http.post<ConsultingEngagement>(`/admin/consulting/enquiries/${encodeURIComponent(id)}/convert`, payload)
    return unwrap(response)
  },

  listEngagements: async (query?: QueryParams) => {
    const response = await http.get<ConsultingPage<ConsultingEngagement>>("/admin/consulting/engagements", { query })
    return unwrap(response)
  },
  createEngagement: async (payload: EngagementRequest) => {
    const response = await http.post<ConsultingEngagement>("/admin/consulting/engagements", payload)
    return unwrap(response)
  },
  updateEngagement: async (id: string, payload: EngagementRequest) => {
    const response = await http.put<ConsultingEngagement>(`/admin/consulting/engagements/${encodeURIComponent(id)}`, payload)
    return unwrap(response)
  },

  listProjects: async (engagementId: string, query?: QueryParams) => {
    const response = await http.get<ConsultingPage<ConsultingProject>>(
      `/admin/consulting/engagements/${encodeURIComponent(engagementId)}/projects`,
      { query },
    )
    return unwrap(response)
  },
  createProject: async (payload: ProjectRequest) => {
    const response = await http.post<ConsultingProject>("/admin/consulting/projects", payload)
    return unwrap(response)
  },
  updateProject: async (id: string, payload: ProjectRequest) => {
    const response = await http.put<ConsultingProject>(`/admin/consulting/projects/${encodeURIComponent(id)}`, payload)
    return unwrap(response)
  },
  listMilestones: async (projectId: string) => {
    const response = await http.get<ConsultingMilestone[]>(
      `/admin/consulting/projects/${encodeURIComponent(projectId)}/milestones`,
    )
    return unwrap(response)
  },
  addMilestone: async (projectId: string, payload: { title: string; description?: string; dueDate?: string; completed?: boolean; completedDate?: string }) => {
    const response = await http.post<ConsultingMilestone>(
      `/admin/consulting/projects/${encodeURIComponent(projectId)}/milestones`,
      payload,
    )
    return unwrap(response)
  },
  updateMilestone: async (milestoneId: string, payload: { title: string; description?: string; dueDate?: string; completed?: boolean; completedDate?: string }) => {
    const response = await http.put<ConsultingMilestone>(
      `/admin/consulting/milestones/${encodeURIComponent(milestoneId)}`,
      payload,
    )
    return unwrap(response)
  },
  completeMilestone: async (milestoneId: string) => {
    throw new Error(`Milestone completion is not exposed as a dedicated endpoint. Use updateMilestone("${milestoneId}", payload) instead.`)
  },
  listDeliverables: async (projectId: string) => {
    const response = await http.get<ConsultingDeliverable[]>(
      `/admin/consulting/projects/${encodeURIComponent(projectId)}/deliverables`,
    )
    return unwrap(response)
  },
  addDeliverable: async (projectId: string, payload: { milestoneId?: string; title: string; description?: string; status?: string; dueDate?: string; ownerId?: string; attachmentId?: string }) => {
    const response = await http.post<ConsultingDeliverable>(
      `/admin/consulting/projects/${encodeURIComponent(projectId)}/deliverables`,
      payload,
    )
    return unwrap(response)
  },
  updateDeliverable: async (deliverableId: string, payload: { milestoneId?: string; title: string; description?: string; status?: string; dueDate?: string; ownerId?: string; attachmentId?: string }) => {
    const response = await http.put<ConsultingDeliverable>(
      `/admin/consulting/deliverables/${encodeURIComponent(deliverableId)}`,
      payload,
    )
    return unwrap(response)
  },
  addNote: async (engagementId: string, payload: { projectId?: string; content: string; internalOnly?: boolean }) => {
    const response = await http.post<ConsultingNote>(
      `/admin/consulting/engagements/${encodeURIComponent(engagementId)}/notes`,
      payload,
    )
    return unwrap(response)
  },
  listNotes: async (engagementId: string) => {
    const response = await http.get<ConsultingNote[]>(`/admin/consulting/engagements/${encodeURIComponent(engagementId)}/notes`)
    return unwrap(response)
  },
}
