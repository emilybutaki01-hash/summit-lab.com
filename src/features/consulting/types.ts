export type EnquiryStatus = "NEW" | "UNDER_REVIEW" | "ASSIGNED" | "PROPOSAL_SENT" | "CONVERTED" | "DECLINED" | "ARCHIVED"
export type EngagementStatus = "PLANNED" | "ACTIVE" | "ON_HOLD" | "COMPLETED" | "CANCELLED"
export type ProjectStatus = "INITIATED" | "IN_PROGRESS" | "AT_RISK" | "COMPLETED" | "CANCELLED"
export type DeliverableStatus = "PENDING" | "IN_PROGRESS" | "SUBMITTED" | "APPROVED" | "REVISION_REQUIRED"

export interface ConsultingCategory {
  id: string
  name: string
  slug: string
  description: string | null
  displayOrder: number
  active: boolean
}

export interface ConsultingService {
  id: string
  categoryId: string | null
  categoryName: string | null
  departmentId: string | null
  departmentName: string | null
  title: string
  slug: string
  summary: string | null
  description: string
  objectives: string | null
  scope: string | null
  requirements: string | null
  featured: boolean
  published: boolean
}

export interface ConsultingEnquiry {
  id: string
  referenceCode: string
  serviceId: string | null
  serviceTitle: string | null
  organizationId: string | null
  departmentId: string | null
  organizationName: string
  contactName: string
  contactEmail: string
  contactPhone: string | null
  subject: string
  scopeDetails: string
  targetStartDate: string | null
  status: EnquiryStatus
  assignedToId: string | null
  assignedToUsername: string | null
  reviewNotes: string | null
  createdAt: string
  updatedAt: string
}

export interface ConsultingEngagement {
  id: string
  engagementCode: string
  title: string
  clientOrganizationId: string
  clientOrganizationName: string
  serviceId: string | null
  serviceTitle: string | null
  sourceEnquiryId: string | null
  departmentId: string | null
  departmentName: string | null
  leadConsultantId: string | null
  leadConsultantUsername: string | null
  objectives: string | null
  scope: string | null
  startDate: string | null
  endDate: string | null
  contractValue: number | null
  progressPercentage: number
  status: EngagementStatus
  createdAt: string
}

export interface ConsultingProject {
  id: string
  engagementId: string
  engagementTitle: string
  projectCode: string
  name: string
  description: string | null
  projectManagerId: string | null
  projectManagerUsername: string | null
  teamMemberUsernames: string[]
  startDate: string | null
  targetEndDate: string | null
  actualEndDate: string | null
  completionPercentage: number
  status: ProjectStatus
  createdAt: string
}

export interface ConsultingMilestone {
  id: string
  projectId: string
  title: string
  description: string | null
  dueDate: string | null
  completed: boolean
  completedDate: string | null
}

export interface ConsultingDeliverable {
  id: string
  projectId: string
  milestoneId: string | null
  title: string
  description: string | null
  status: DeliverableStatus
  dueDate: string | null
  ownerId: string | null
  ownerUsername: string | null
  attachmentUrl: string | null
}

export interface ConsultingNote {
  id: string
  engagementId: string
  projectId: string | null
  authorUsername: string
  content: string
  internalOnly: boolean
  createdAt: string
}

export interface ConsultingSummary {
  totalEnquiries: number
  newEnquiries: number
  convertedEnquiries: number
  totalEngagements: number
  activeEngagements: number
  completedEngagements: number
  activeProjects: number
  completedProjects: number
}

export interface ConsultingPage<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
  hasNext: boolean
  hasPrevious: boolean
}

export interface EnquiryRequest {
  serviceId?: string | null
  organizationName: string
  contactName: string
  contactEmail: string
  contactPhone?: string
  subject: string
  scopeDetails: string
  targetStartDate?: string
}

export interface ServiceRequest {
  categoryId?: string | null
  departmentId?: string | null
  title: string
  summary?: string
  description: string
  objectives?: string
  scope?: string
  requirements?: string
  featured?: boolean
  published?: boolean
}

export interface EngagementRequest {
  title: string
  clientOrganizationId: string
  clientOrganizationName: string
  service: string
  enquiryId?: string | null
  departmentId?: string | null
  leadConsultantId?: string | null
  startDate: string
  endDate: string
  contractValue: number
  progressPercentage: number
  status: EngagementStatus
}

export interface EngagementConversionRequest {
  title: string
  clientOrganizationId: string
  clientOrganizationName: string
  serviceId?: string | null
  sourceEnquiryId?: string | null
  status?: EngagementStatus
}

export interface ProjectRequest {
  engagementId: string
  name: string
  description?: string
  projectManagerId?: string | null
  teamMemberIds?: string[]
  startDate?: string
  targetEndDate?: string
  actualEndDate?: string | null
  completionPercentage?: number
  status?: ProjectStatus
}
