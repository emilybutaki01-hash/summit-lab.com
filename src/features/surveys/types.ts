export type SurveyStatus = "DRAFT" | "SCHEDULED" | "PUBLISHED" | "CLOSED" | "ARCHIVED"

export type QuestionType =
  | "SHORT_TEXT"
  | "LONG_TEXT"
  | "SINGLE_CHOICE"
  | "MULTIPLE_CHOICE"
  | "YES_NO"
  | "DROPDOWN"
  | "RATING_SCALE"
  | "LIKERT_SCALE"
  | "MATRIX"
  | "NUMBER"
  | "DATE"
  | "FILE_UPLOAD"

export interface SurveyQuestion {
  id: string
  prompt: string
  helpText?: string
  questionType: QuestionType
  required: boolean
  sortOrder: number
  options?: string[]
  scaleMin?: number
  scaleMax?: number
}

export interface SurveySection {
  id: string
  title: string
  description?: string
  sortOrder: number
  questions: SurveyQuestion[]
}

export interface SurveySummary {
  id: string
  title: string
  slug?: string
  shareToken?: string
  publicParticipationUrl?: string
  description?: string
  status: SurveyStatus
  departmentId?: string
  departmentName?: string
  researchProjectId?: string
  ownerId?: string
  ownerName?: string
  anonymousAllowed: boolean
  requiresAuthentication: boolean
  allowMultipleSubmissions: boolean
  maxSubmissions?: number
  submissionCount: number
  opensAt?: string
  closesAt?: string
  publishedAt?: string
  closedAt?: string
  createdAt: string
  sections?: SurveySection[]
}

export interface SurveyDetail extends SurveySummary {
  sections: SurveySection[]
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
}

export interface SurveyQuestionRequest {
  prompt: string
  helpText?: string
  questionType: QuestionType
  required: boolean
  sortOrder: number
  options?: string[]
  scaleMin?: number
  scaleMax?: number
}

export interface SurveySectionRequest {
  title: string
  description?: string
  sortOrder: number
  questions: SurveyQuestionRequest[]
}

export interface CreateSurveyRequest {
  title: string
  slug?: string
  description?: string
  departmentId?: string
  researchProjectId?: string
  anonymousAllowed: boolean
  requiresAuthentication: boolean
  allowMultipleSubmissions: boolean
  maxSubmissions?: number
  opensAt?: string
  closesAt?: string
  sections: SurveySectionRequest[]
}

export interface SurveySubmissionRequest {
  respondentName?: string
  respondentEmail?: string
  anonymous: boolean
  answers: Array<{
    questionId: string
    textValue?: string
    selectedOptions?: string[]
    numericValue?: number
  }>
}

export interface SurveySubmission {
  id: string
  surveyId: string
  surveyTitle: string
  respondentName?: string
  respondentEmail?: string
  anonymous: boolean
  submittedAt: string
  answers: Array<{
    id: string
    questionId: string
    questionPrompt: string
    textValue?: string
    selectedOptions?: string[]
    numericValue?: number
  }>
}

export type PublicSurveyPayload = SurveyDetail
