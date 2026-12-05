import { env } from "./env"

export const appConfig = {
  name: "Summit Lab Training & Consultancy",
  idleTimeoutSeconds: env.idleTimeoutSeconds,
  accessTokenTtlSeconds: env.accessTokenTtlSeconds,
} as const
