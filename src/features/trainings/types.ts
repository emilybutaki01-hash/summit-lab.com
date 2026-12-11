export type TrainingStatus = "DRAFT" | "PUBLISHED";
export type TrainingDeliveryMode = "ONLINE" | "PHYSICAL" | "HYBRID";

export interface TrainingImage {
  url: string;
  name: string;
}

export interface TrainingImageSelection extends TrainingImage {
  file?: File;
}

export interface Training {
  id: string;
  slug?: string;
  categoryId?: string;
  departmentId?: string;
  title: string;
  shortDescription: string;
  description: string;
  objectives: string;
  learningOutcomes: string;
  defaultDeliveryMode: TrainingDeliveryMode;
  durationHours: number;
  fee: number | null;
  certificateAwarded: boolean;
  featured: boolean;
  status: TrainingStatus;
  categoryName: string;
}

export type TrainingSessionStatus =
  | "SCHEDULED"
  | "OPEN_FOR_REGISTRATION"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface TrainingSession {
  id: string;
  programmeId: string;
  programmeTitle: string;
  programmeCategoryId: string | null;
  programmeCategoryName: string | null;
  programmeDescription: string;
  sessionCode: string;
  cohortTitle: string;
  facilitatorId: string | null;
  facilitatorUsername: string | null;
  deliveryMode: TrainingDeliveryMode;
  venue: string | null;
  meetingLink: string | null;
  startsAt: string;
  endsAt: string;
  durationMinutes: number;
  maxCapacity: number;
  enrolledCount: number;
  status: TrainingSessionStatus;
}

export interface TrainingRegistrationRequest {
  sessionId: string;
  participantName: string;
  participantEmail: string;
  organizationId?: string;
  participantPhone?: string;
  organizationName?: string;
  jobTitle?: string;
  notes?: string;
}

export interface TrainingEnquiryRequest {
  programmeId?: string;
  organizationName?: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  participantCount?: number;
  message: string;
}

export interface TrainingPage {
  content: Training[];
  totalPages: number;
}

export interface TrainingFormValues {
  categoryId?: string;
  departmentId?: string;
  title: string;
  shortDescription: string;
  description: string;
  objectives: string;
  learningOutcomes: string;
  defaultDeliveryMode: TrainingDeliveryMode;
  durationHours: number;
  fee: number | null;
  certificateAwarded: boolean;
  featured: boolean;
  status: TrainingStatus;
}
