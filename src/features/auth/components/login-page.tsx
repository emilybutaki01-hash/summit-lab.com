import { Link } from "react-router-dom"
import { motion } from "motion/react"
import { ArrowLeft } from "lucide-react"
import { routes } from "@/config/routes.config"
import type { SignOutReason } from "../types"
import { LoginForm } from "./login-form"

const HERO_BG_SRC = "/summitHero.png"
const LOGO_SRC = "/logo.jpeg"

export function LoginPage({ reason }: { reason?: SignOutReason }) {
  return (
    <main className="relative isolate flex min-h-svh items-center overflow-hidden bg-[#292D2B]">
      <img
        src={HERO_BG_SRC}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#101714]/55" />
      <div aria-hidden="true" className="absolute bottom-0 left-0 h-1.5 w-full bg-[#A5CE39]" />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-10 sm:px-8 lg:grid-cols-[1.2fr_1fr] lg:px-16">
        <section className="hidden lg:block">
          <p className="mb-6 text-sm font-semibold uppercase tracking-[0.2em] text-[#A5CE39]">
            Summit Lab Training &amp; Consultancy
          </p>
          <h1 className="max-w-2xl font-serif text-6xl font-light leading-[1.08] tracking-tight text-white [text-shadow:0_2px_20px_rgba(0,0,0,0.5)]">
            Building skills.
            <br />
            Strengthening organisations.
            <br />
            <span className="text-[#A5CE39]">Inspiring excellence.</span>
          </h1>

          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/30 pt-6 text-sm font-semibold uppercase tracking-[0.16em] text-white/90">
            <span>Training</span>
            <span className="text-[#A5CE39]">·</span>
            <span>Consultancy</span>
            <span className="text-[#A5CE39]">·</span>
            <span>Coaching</span>
          </div>
        </section>

        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mx-auto w-full max-w-md rounded-2xl border border-white/30 bg-white/95 p-7 shadow-2xl backdrop-blur-md sm:p-10"
        >
          <img src={LOGO_SRC} alt="Summit Lab" className="mb-6 h-12 w-auto" />

          <h2 className="font-serif text-3xl font-light tracking-tight text-[#292D2B]">
            Welcome back
          </h2>
          <p className="mb-8 mt-2 text-sm text-[#52665A]">
            Sign in to manage trainings, consultancy, surveys and content.
          </p>

          <LoginForm reason={reason} />

          <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#E5EAE6] pt-5">
            <Link
              to={routes.home}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#168447] hover:underline"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Back to website
            </Link>
            <span className="text-xs text-[#69736C]">
              © {new Date().getFullYear()} Summit Lab
            </span>
          </div>
        </motion.section>
      </div>
    </main>
  )
}
