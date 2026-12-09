import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { Link, useLocation, useNavigationType } from "react-router-dom"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowLeft, ClipboardList, Menu, Moon, Search, Sun, X } from "lucide-react"
import { routes } from "@/config/routes.config"
import { SiteSearch } from "@/website/components/SiteSearch"
import { useWebsitePreferences } from "@/website/context/WebsitePreferences"

/** Homepage sections that the navbar tracks while scrolling. Order = top to bottom. */
const SECTION_IDS = [
  "home-intro",
  "about",
  "training-development",
  "consultancy-business-support",
  "clients",
  "calendar-updates",
  "footer",
] as const
const FALLBACK_HEADER_HEIGHT = 76

/* ════════════════════════════════════════════════════════════════
   Hooks (100% Preserved)
   ════════════════════════════════════════════════════════════════ */

function useHashScroll(getOffset: () => number) {
  const location = useLocation()
  const navType = useNavigationType()
  const prevPath = useRef<string | null>(null)
  const prevHash = useRef("")

  useEffect(() => {
    const samePage = prevPath.current === location.pathname
    const hadHash = prevHash.current !== ""
    prevPath.current = location.pathname
    prevHash.current = location.hash

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const state = location.state
    const requestedSmoothScroll =
      typeof state === "object" &&
      state !== null &&
      "scrollBehavior" in state &&
      state.scrollBehavior === "smooth"
    const behavior: ScrollBehavior =
      reduceMotion || (!samePage && !requestedSmoothScroll) ? "auto" : "smooth"

    if (!location.hash) {
      if (navType === "POP") return
      if (!samePage || hadHash) window.scrollTo({ top: 0, behavior })
      return
    }

    const id = decodeURIComponent(location.hash.slice(1))
    let tries = 0
    let timer: number | undefined

    const attempt = () => {
      const el = document.getElementById(id)
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - getOffset()
        window.scrollTo({ top: Math.max(0, top), behavior })
        return
      }
      if (tries++ < 20) timer = window.setTimeout(attempt, 50)
    }
    attempt()
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.hash, location.key])
}

function useScrollSpy(enabled: boolean, getOffset: () => number) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) {
      setActive(null)
      return
    }
    let raf = 0

    const compute = () => {
      raf = 0
      const line = getOffset() + 24
      let current: string | null = null
      let lastFound: string | null = null

      for (const id of SECTION_IDS) {
        const el = document.getElementById(id)
        if (!el) continue
        lastFound = id
        const rect = el.getBoundingClientRect()
        if (rect.top <= line && rect.bottom > line) current = id
      }

      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (atBottom && lastFound) current = lastFound

      setActive(current)
    }

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(compute)
    }

    compute()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    const resizeObserver = new ResizeObserver(schedule)
    resizeObserver.observe(document.body)

    return () => {
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      resizeObserver.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled])

  return active
}

/* ════════════════════════════════════════════════════════════════
   Sub-Route Return Helper
   ════════════════════════════════════════════════════════════════ */

function getBackDestination(pathname: string): { label: string; to: string } | null {
  const clean = pathname.replace(/\/+$/, "")
  if (clean.startsWith(`${routes.trainings}/`)) {
    return { label: "Back to Trainings", to: routes.trainings }
  }
  if (clean.startsWith(`${routes.consultancy}/`)) {
    return { label: "Back to Consultancy", to: routes.consultancy }
  }
  if (clean.startsWith(`${routes.blog}/`)) {
    return { label: "Back to Blog", to: routes.blog }
  }
  if (clean.startsWith(`${routes.publicSurveys}/`)) {
    return { label: "Back to Surveys", to: routes.publicSurveys }
  }
  if (clean.startsWith(`${routes.gallery}/`)) {
    return { label: "Back to Gallery", to: routes.gallery }
  }
  return null
}

/* ════════════════════════════════════════════════════════════════
   Small pieces
   ════════════════════════════════════════════════════════════════ */

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168447]"

const MotionLink = motion(Link)

function desktopLinkClass(active: boolean) {
  return `relative whitespace-nowrap py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors duration-200 ${focusRing} ${
    active ? "text-[#168447]" : "text-[#454D48] hover:text-[#168447]"
  }`
}

function mobileLinkClass(active: boolean) {
  return `relative flex items-center border-b border-[#F0F2F0] px-2 py-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#168447] ${
    active ? "bg-[#F3F8F4] text-[#168447]" : "text-[#454D48] hover:bg-[#F7FAF7] hover:text-[#168447]"
  }`
}

function ActiveIndicator({
  active,
  mobile = false,
  reducedMotion = false,
}: {
  active: boolean
  mobile?: boolean
  reducedMotion?: boolean
}) {
  if (!active) return null
  if (mobile) {
    return (
      <span
        aria-hidden="true"
        className="active-nav-indicator absolute inset-y-0 left-0 w-[3px] bg-[#168447]"
      />
    )
  }
  return (
    <motion.span
      layoutId="active-desktop-nav-indicator"
      aria-hidden="true"
      transition={
        reducedMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 380, damping: 32 }
      }
      className="active-nav-indicator absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#168447]"
    />
  )
}

function NavItem({
  to,
  active,
  mobile = false,
  reducedMotion = false,
  onClick,
  scrollBehavior,
  children,
}: {
  to: string
  active: boolean
  mobile?: boolean
  reducedMotion?: boolean
  onClick?: () => void
  scrollBehavior?: ScrollBehavior
  children: ReactNode
}) {
  return (
    <MotionLink
      to={to}
      state={scrollBehavior ? { scrollBehavior } : undefined}
      onClick={onClick}
      aria-current={active ? "true" : undefined}
      className={mobile ? mobileLinkClass(active) : desktopLinkClass(active)}
      whileHover={reducedMotion ? undefined : { y: -1 }}
      whileTap={reducedMotion ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
    >
      {children}
      <ActiveIndicator active={active} mobile={mobile} reducedMotion={reducedMotion} />
    </MotionLink>
  )
}

function NavigationDropdown({
  label,
  items,
  mobile = false,
  onSelect,
}: {
  label: string
  items: Array<{ label: string; to: string; scrollBehavior?: ScrollBehavior }>
  mobile?: boolean
  onSelect?: () => void
}) {
  const [open, setOpen] = useState(false)
  const closeTimer = useRef<number | undefined>(undefined)
  const itemClass = mobile
    ? "flex items-center border-b border-[#F0F2F0] px-4 py-3 text-sm font-semibold text-[#454D48] transition-colors hover:bg-[#F7FAF7] hover:text-[#168447]"
    : "block whitespace-nowrap px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#454D48] transition-colors hover:bg-[#F3F8F4] hover:text-[#168447]"

  const cancelClose = () => {
    if (closeTimer.current !== undefined) window.clearTimeout(closeTimer.current)
  }
  const scheduleClose = () => {
    cancelClose()
    closeTimer.current = window.setTimeout(() => setOpen(false), 140)
  }

  return (
    <div
      className={mobile ? "" : "relative"}
      onMouseEnter={mobile ? undefined : () => { cancelClose(); setOpen(true) }}
      onMouseLeave={mobile ? undefined : scheduleClose}
      onFocus={() => { cancelClose(); setOpen(true) }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) scheduleClose()
      }}
    >
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => { cancelClose(); setOpen((value) => !value) }}
        className={mobile
          ? "flex w-full items-center justify-between border-b border-[#F0F2F0] px-2 py-4 text-left text-sm font-semibold text-[#454D48] transition-colors hover:bg-[#F7FAF7] hover:text-[#168447]"
          : "flex cursor-pointer list-none items-center gap-1 whitespace-nowrap py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#454D48] transition-colors hover:text-[#168447]"}
      >
        {label}
        <span aria-hidden="true" className={`text-[#168447] transition-transform duration-200 ${open ? "rotate-180" : ""}`}>⌄</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className={mobile ? "pl-3" : "absolute left-1/2 top-full z-50 min-w-52 -translate-x-1/2 rounded-lg border border-[#DDE4DE] bg-white py-2 shadow-lg shadow-[#183B2B]/10"}
          >
            {items.map((item) => (
              <Link key={item.label} to={item.to} state={item.scrollBehavior ? { scrollBehavior: item.scrollBehavior } : undefined} onClick={onSelect} className={itemClass}>
                {item.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ThemeToggle({ mobile = false }: { mobile?: boolean }) {
  const { theme, toggleTheme, t } = useWebsitePreferences()
  const dark = theme === "dark"

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileTap={{ scale: 0.94 }}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      title={dark ? "Light mode" : "Dark mode"}
      className={`group relative inline-flex items-center gap-2 rounded-md border border-[#DDE4DE] px-2.5 py-2 text-xs font-semibold text-[#454D48] transition-colors hover:border-[#168447] hover:text-[#168447] dark:border-white/15 dark:text-white/80 dark:hover:border-[#A5CE39] dark:hover:text-[#A5CE39] ${mobile ? "size-10 justify-center px-0" : ""}`}
    >
      <span className="relative size-4 overflow-hidden">
        <motion.span
          animate={{ rotate: dark ? 180 : 0, scale: dark ? 0.85 : 1 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="absolute inset-0"
        >
          {dark ? <Moon className="size-4" aria-hidden="true" /> : <Sun className="size-4" aria-hidden="true" />}
        </motion.span>
      </span>
      {!mobile && <span>{dark ? t("Light") : t("Dark")}</span>}
    </motion.button>
  )
}

/* ════════════════════════════════════════════════════════════════
   Navbar
   ════════════════════════════════════════════════════════════════ */
export function WebsiteNavigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const prefersReducedMotion = useReducedMotion() ?? false
  const { t } = useWebsitePreferences()
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const getHeaderHeight = () => headerRef.current?.offsetHeight ?? FALLBACK_HEADER_HEIGHT
  const onHome = location.pathname === routes.home
  const backDestination = getBackDestination(location.pathname)

  useHashScroll(getHeaderHeight)
  const activeSection = useScrollSpy(onHome, getHeaderHeight)

  const closeMobileControls = () => {
    setMobileMenuOpen(false)
    setMobileSearchOpen(false)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      if (mobileMenuOpen) menuButtonRef.current?.focus()
      closeMobileControls()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [mobileMenuOpen])

  useEffect(() => {
    closeMobileControls()
  }, [location.pathname, location.search, location.hash, location.key])

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)")
    const onChange = (event: MediaQueryListEvent) => event.matches && closeMobileControls()
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  }, [])

  useEffect(() => {
    if (!mobileMenuOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [mobileMenuOpen])

  const contactActive =
    location.pathname === routes.contact ||
    (onHome && (location.hash === "#footer" || activeSection === "footer"))

  return (
    <>
      <header
        ref={headerRef}
        className={`${
          onHome ? "fixed inset-x-0 top-0" : "sticky top-0"
        } z-50 max-lg:pt-[env(safe-area-inset-top)] border-b border-[#E5EAE6] print:hidden transition-[background-color,border-color,box-shadow] duration-200 ${
          scrolled || mobileMenuOpen
            ? "bg-white/95 shadow-md shadow-[#183B2B]/8 backdrop-blur-md"
            : "bg-white"
        }`}
      >
        <nav aria-label="Main navigation" className="mx-auto max-w-[1440px] px-[6%]">
          <div className="grid min-h-[76px] grid-cols-[1fr_auto] items-center gap-3 lg:grid-cols-[minmax(190px,1fr)_auto_minmax(190px,1fr)] lg:gap-7">
            <Link
              to={routes.home}
              aria-label="Summit Lab homepage"
              onClick={() => {
                closeMobileControls()
                if (onHome && !location.hash) window.scrollTo({ top: 0, behavior: "smooth" })
              }}
              className={`flex w-fit min-w-0 items-center rounded-sm transition-transform duration-200 hover:scale-[1.01] ${focusRing}`}
            >
              <img
                src="/logo.jpeg"
                alt="Summit Lab Training & Consultancy"
                className="h-12 w-auto max-w-[170px] object-contain sm:h-14 sm:max-w-[200px]"
              />
            </Link>

            {/* Desktop links */}
            <div className="hidden items-center justify-center gap-5 lg:flex xl:gap-8">
              <NavItem
                to={`${routes.home}#home-intro`}
                active={onHome && (!activeSection || activeSection === "home-intro")}
                reducedMotion={prefersReducedMotion}
                scrollBehavior="smooth"
              >
                {t("Home")}
              </NavItem>
              <NavigationDropdown
                label="Services"
                items={[
                  { label: "Trainings", to: `${routes.home}#training-development`, scrollBehavior: "smooth" },
                  { label: "Consultancy", to: `${routes.home}#consultancy-business-support`, scrollBehavior: "smooth" },
                ]}
              />
              <NavigationDropdown
                label="Events & Updates"
                items={[
                  { label: "Blogs", to: routes.blog },
                  { label: "Training Update", to: `${routes.eventsUpdates}#training-updates` },
                  { label: "Consultancy Updates", to: `${routes.eventsUpdates}#consultancy-updates` },
                ]}
              />
              <NavItem
                to={routes.gallery}
                active={location.pathname.startsWith(routes.gallery)}
                reducedMotion={prefersReducedMotion}
              >
                {t("Gallery")}
              </NavItem>
              <NavItem
                to={routes.contact}
                active={contactActive}
                reducedMotion={prefersReducedMotion}
              >
                {t("Contact Us")}
              </NavItem>
            </div>

            <div className="hidden items-center justify-self-end gap-2 lg:flex">
              <ThemeToggle />
              <SiteSearch />
            </div>

            {/* Mobile controls */}
            <div className="flex items-center justify-self-end gap-1 lg:hidden">
              <ThemeToggle mobile />
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen((value) => !value)
                  setMobileMenuOpen(false)
                }}
                aria-label={mobileSearchOpen ? "Close search" : "Show search"}
                aria-expanded={mobileSearchOpen}
                className="flex size-10 items-center justify-center rounded-md text-[#292D2B] transition-colors hover:bg-[#F3F8F4] hover:text-[#168447] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#168447]"
              >
                {mobileSearchOpen ? <X size={21} /> : <Search size={21} />}
              </button>
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => {
                  setMobileMenuOpen((value) => !value)
                  setMobileSearchOpen(false)
                }}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation"
                className="flex size-10 items-center justify-center rounded-md text-[#292D2B] transition-colors hover:bg-[#F3F8F4] hover:text-[#168447] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#168447]"
              >
                {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileSearchOpen && (
              <motion.div
                initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="overflow-hidden border-t border-[#E5EAE6] lg:hidden"
              >
                <div className="py-3">
                  <SiteSearch mobile />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>

        {/* Contextual Back Bar on Detail / Sub-Routes */}
        {backDestination && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t border-[#E5EAE6] bg-[#F7FAF7]/95"
          >
            <div className="mx-auto flex max-w-[1440px] items-center justify-between px-[6%] py-2">
              <Link
                to={backDestination.to}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#168447] transition-colors hover:text-[#0F5A30] ${focusRing}`}
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>{t(backDestination.label)}</span>
              </Link>
            </div>
          </motion.div>
        )}

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="lg:hidden">
              <motion.button
                type="button"
                tabIndex={-1}
                aria-label="Close menu"
                onClick={closeMobileControls}
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="absolute inset-x-0 top-full h-[calc(100dvh-76px-env(safe-area-inset-top))] cursor-default bg-[#0c2214]/35 backdrop-blur-[1px]"
              />
              <motion.div
                id="mobile-navigation"
                initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-0 top-full max-h-[calc(100dvh-76px-env(safe-area-inset-top))] overflow-y-auto overscroll-contain border-b border-[#E5EAE6] bg-white px-4 pb-4 pt-1 shadow-lg shadow-[#183B2B]/10 sm:px-7"
              >
                <div className="flex flex-col">
                  <NavItem
                    to={`${routes.home}#home-intro`}
                    active={onHome && (!activeSection || activeSection === "home-intro")}
                    mobile
                    onClick={closeMobileControls}
                    scrollBehavior="smooth"
                  >
                    {t("Home")}
                  </NavItem>
                  <NavigationDropdown
                    label="Services"
                    mobile
                    onSelect={closeMobileControls}
                    items={[
                      { label: "Trainings", to: `${routes.home}#training-development`, scrollBehavior: "smooth" },
                      { label: "Consultancy", to: `${routes.home}#consultancy-business-support`, scrollBehavior: "smooth" },
                    ]}
                  />
                  <NavigationDropdown
                    label="Events & Updates"
                    mobile
                    onSelect={closeMobileControls}
                    items={[
                      { label: "Blogs", to: routes.blog },
                      { label: "Training Update", to: `${routes.eventsUpdates}#training-updates` },
                      { label: "Consultancy Updates", to: `${routes.eventsUpdates}#consultancy-updates` },
                    ]}
                  />
                  <NavItem
                    to={routes.gallery}
                    active={location.pathname.startsWith(routes.gallery)}
                    mobile
                    onClick={closeMobileControls}
                  >
                    {t("Gallery")}
                  </NavItem>
                  <NavItem
                    to={routes.contact}
                    active={contactActive}
                    mobile
                    onClick={closeMobileControls}
                  >
                    {t("Contact Us")}
                  </NavItem>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </header>

      <motion.div
        whileHover={prefersReducedMotion ? undefined : { y: -2 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
        className="fixed bottom-4 right-3 z-40 sm:bottom-6 sm:right-6"
      >
        <Link
          to={routes.publicSurveys}
          className="survey-cta-pulse inline-flex max-w-[calc(100vw-1.5rem)] items-center gap-2 rounded-full border border-white/40 bg-[#126C39]/25 px-4 py-3 text-sm font-semibold text-[#126C39] dark:text-white shadow-lg shadow-[#183B2B]/20 backdrop-blur-md transition-colors hover:bg-[#126C39]/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447] sm:px-5"
        >
          <ClipboardList aria-hidden="true" className="size-4 shrink-0" />
          <span>{t("Participate in a Survey")}</span>
        </Link>
      </motion.div>
    </>
  )
}
