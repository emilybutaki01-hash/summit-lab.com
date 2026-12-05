export interface ApiSuccess<T> {
  success: boolean
  message: string
  data: T
  timestamp: string
}

export type RawValidationErrors =
  | Record<string, string | string[]>
  | Array<{ field?: string; message?: string; defaultMessage?: string }>

export interface ApiErrorBody {
  timestamp?: string
  status?: number
  error?: string
  code?: string
  message?: string
  path?: string
  validationErrors?: RawValidationErrors
}

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

export type QueryParams = Record<string, string | number | boolean | undefined | null>
