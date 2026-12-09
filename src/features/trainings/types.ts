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
