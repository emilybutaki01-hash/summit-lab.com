import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react"
import { Link, useLocation, useNavigationType } from "react-router-dom"
import { ChevronDown, ClipboardList, Menu, Search, X } from "lucide-react"
import { routes } from "@/config/routes.config"
import { SiteSearch } from "@/website/components/SiteSearch"

const serviceLinks = [
  { label: "All services", to: routes.services },
  { label: "Trainings", to: routes.trainings },
  { label: "Consultancy Services", to: routes.consultancy },
]

/** Homepage sections that the navbar tracks while scrolling. Order = top to bottom. */
const SECTION_IDS = ["about"] as const
const FALLBACK_HEADER_HEIGHT = 76

/* ════════════════════════════════════════════════════════════════
   Hooks
   ════════════════════════════════════════════════════════════════ */

/**
 * React Router does not scroll to #hash on its own. This does, with the sticky
 * header offset, and it also works when the link is clicked again while already
 * on that hash. Back/forward keep the browser's own scroll restoration.
 */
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
    const behavior: ScrollBehavior = reduceMotion || !samePage ? "auto" : "smooth"

    if (!location.hash) {
      if (navType === "POP") return
      if (!samePage || hadHash) window.scrollTo({ top: 0, behavior })
      return
    }

    const id = decodeURIComponent(location.hash.slice(1))
    let tries = 0
    let timer: number | undefined

    // the target page may still be rendering, so retry briefly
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

/** Returns the id of the section currently under the header (or null). */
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

      // a short last section can never reach the top, so claim it at the page bottom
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
    const resizeObserver = new ResizeObserver(schedule) // content loading changes positions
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
   Small pieces
   ════════════════════════════════════════════════════════════════ */

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168447]"

function desktopLinkClass(active: boolean) {
  return `relative whitespace-nowrap py-2 text-sm font-semibold transition-colors ${focusRing} ${
    active ? "text-[#168447]" : "text-[#454D48] hover:text-[#168447]"
  }`
}

function mobileLinkClass(active: boolean) {
  return `relative flex items-center border-b border-[#F0F2F0] px-2 py-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#168447] ${
    active ? "bg-[#F3F8F4] text-[#168447]" : "text-[#454D48] hover:bg-[#F7FAF7] hover:text-[#168447]"
  }`
}

function ActiveIndicator({ active, mobile = false }: { active: boolean; mobile?: boolean }) {
  if (!active) return null
  return (
    <span
      aria-hidden="true"
      className={
        mobile
          ? "active-nav-indicator absolute inset-y-0 left-0 w-[3px] bg-[#168447]"
          : "active-nav-indicator absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#168447]"
      }
    />
  )
}

function NavItem({
  to,
  active,
  mobile = false,
  onClick,
  children,
}: {
  to: string
  active: boolean
  mobile?: boolean
  onClick?: () => void
  children: ReactNode
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      aria-current={active ? "true" : undefined}
      className={mobile ? mobileLinkClass(active) : desktopLinkClass(active)}
    >
      {children}
      <ActiveIndicator active={active} mobile={mobile} />
    </Link>
  )
}

/* ════════════════════════════════════════════════════════════════
   Services dropdown
   ════════════════════════════════════════════════════════════════ */
function ServicesDropdown({
  mobile = false,
  onNavigate,
}: {
  mobile?: boolean
  onNavigate?: () => void
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const openedByHover = useRef(false)
  const closeTimer = useRef<number | undefined>(undefined)
  const { pathname, key } = useLocation()

  const active =
    pathname.startsWith(routes.services) ||
    pathname.startsWith(routes.trainings) ||
    pathname.startsWith(routes.consultancy)
  const panelId = mobile ? "mobile-services-menu" : "desktop-services-menu"

  const close = () => {
    openedByHover.current = false
    setOpen(false)
  }

  // close after any navigation
  useEffect(() => {
    close()
  }, [key])

  // close when clicking / tapping elsewhere
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close()
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const items = () =>
    Array.from(rootRef.current?.querySelectorAll<HTMLAnchorElement>("[data-menu-item]") ?? [])

  function onTriggerKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setOpen(true)
      requestAnimationFrame(() => items()[0]?.focus())
    }
  }

  function onMenuKeyDown(event: ReactKeyboardEvent<HTMLUListElement>) {
    const list = items()
    if (!list.length) return
    const index = list.indexOf(document.activeElement as HTMLAnchorElement)
    const move = (next: number) => {
      event.preventDefault()
      list[(next + list.length) % list.length]?.focus()
    }
    if (event.key === "ArrowDown") move(index + 1)
    else if (event.key === "ArrowUp") move(index - 1)
    else if (event.key === "Home") move(0)
    else if (event.key === "End") move(list.length - 1)
  }

  function onTriggerClick() {
    // on desktop a hover has already opened the menu; the click should not instantly close it
    if (!mobile && openedByHover.current) {
      openedByHover.current = false
      return
    }
    setOpen((value) => !value)
  }

  return (
    <div
      ref={rootRef}
      className={mobile ? "w-full" : "relative"}
      onMouseEnter={() => {
        if (mobile) return
        window.clearTimeout(closeTimer.current)
        if (!open) {
          openedByHover.current = true
          setOpen(true)
        }
      }}
      onMouseLeave={() => {
        if (mobile) return
        closeTimer.current = window.setTimeout(close, 120)
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation()
          close()
          triggerRef.current?.focus()
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close()
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onTriggerClick}
        onKeyDown={onTriggerKeyDown}
        className={
          mobile
            ? `relative flex w-full items-center justify-between border-b border-[#F0F2F0] px-2 py-4 text-left text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#168447] ${
                active ? "bg-[#F3F8F4] text-[#168447]" : "text-[#454D48]"
              }`
            : `${desktopLinkClass(active)} inline-flex items-center gap-1.5`
        }
      >
        Services
        <ChevronDown
          aria-hidden="true"
          className={`size-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
        <ActiveIndicator active={active} mobile={mobile} />
      </button>

      {open && (
        // desktop: the wrapper's top padding bridges the gap so the pointer never leaves the menu
        <div
          className={
            mobile
              ? "border-b border-[#E5EAE6] bg-[#F7FAF7]"
              : "absolute left-1/2 top-full z-50 w-60 -translate-x-1/2 pt-2"
          }
        >
          <ul
            id={panelId}
            onKeyDown={onMenuKeyDown}
            className={
              mobile
                ? "py-1 pl-4"
                : "rounded-lg border border-[#E5EAE6] bg-white p-2 shadow-lg shadow-[#183B2B]/10"
            }
          >
            {serviceLinks.map((item) => {
              const current = pathname.startsWith(item.to)
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    data-menu-item
                    aria-current={current ? "page" : undefined}
                    onClick={() => {
                      close()
                      onNavigate?.()
                    }}
                    className={
                      mobile
                        ? `block border-b border-[#E5EAE6] px-3 py-3 text-sm font-medium last:border-0 hover:bg-[#EEF5EF] hover:text-[#168447] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#168447] ${current ? "text-[#168447]" : "text-[#454D48]"}`
                        : `block rounded-md px-3 py-2.5 text-sm font-medium hover:bg-[#F3F8F4] hover:text-[#168447] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#168447] ${current ? "bg-[#F3F8F4] text-[#168447]" : "text-[#454D48]"}`
                    }
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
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
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const getHeaderHeight = () => headerRef.current?.offsetHeight ?? FALLBACK_HEADER_HEIGHT
  const onHome = location.pathname === routes.home

  useHashScroll(getHeaderHeight)
  const activeSection = useScrollSpy(onHome, getHeaderHeight)

  const closeMobileControls = () => {
    setMobileMenuOpen(false)
    setMobileSearchOpen(false)
  }

  // shadow once the page has scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Escape closes the mobile panels and returns focus to the menu button
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      if (mobileMenuOpen) menuButtonRef.current?.focus()
      closeMobileControls()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [mobileMenuOpen])

  // close the mobile panels after navigating
  useEffect(() => {
    closeMobileControls()
  }, [location.pathname, location.search, location.hash, location.key])

  // reset when the window grows to the desktop layout
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)")
    const onChange = (event: MediaQueryListEvent) => event.matches && closeMobileControls()
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  }, [])

  // lock page scroll behind the open mobile menu
  useEffect(() => {
    if (!mobileMenuOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [mobileMenuOpen])

  const aboutActive = location.pathname === routes.about || (onHome && activeSection === "about")
  const contactActive = location.pathname === routes.contact

  return (
    <>
      <header
        ref={headerRef}
        className={`sticky top-0 z-50 border-b border-[#E5EAE6] bg-white transition-shadow duration-200 print:hidden ${
          scrolled || mobileMenuOpen ? "shadow-md shadow-[#183B2B]/8" : ""
        }`}
      >
        <nav aria-label="Main navigation" className="mx-auto max-w-[1440px] px-4 sm:px-7 lg:px-10">
          <div className="grid min-h-[76px] grid-cols-[1fr_auto] items-center gap-3 lg:grid-cols-[minmax(190px,1fr)_auto_minmax(190px,1fr)] lg:gap-5">
            <Link
              to={routes.home}
              aria-label="Summit Lab homepage"
              onClick={() => {
                closeMobileControls()
                // already on the plain homepage: the route does not change, so scroll up manually
                if (onHome && !location.hash) window.scrollTo({ top: 0, behavior: "smooth" })
              }}
              className="flex w-fit min-w-0 items-center rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168447]"
            >
              <img
                src="/logo.jpeg"
                alt="Summit Lab Training & Consultancy"
                className="h-11 w-auto max-w-[160px] object-contain sm:h-14 sm:max-w-[190px]"
              />
            </Link>

            {/* Desktop links */}
            <div className="hidden items-center justify-center gap-5 lg:flex xl:gap-7">
              <NavItem to={routes.home} active={onHome && !activeSection}>
                Home
              </NavItem>
              <NavItem to={routes.about} active={aboutActive}>
                About
              </NavItem>
              <ServicesDropdown />
              <NavItem to={routes.partners} active={location.pathname === routes.partners}>
                Partners
              </NavItem>
              <NavItem to={routes.gallery} active={location.pathname.startsWith(routes.gallery)}>
                Gallery
              </NavItem>
              <NavItem to={routes.blog} active={location.pathname.startsWith(routes.blog)}>
                Blog
              </NavItem>
              <NavItem to={routes.contact} active={contactActive}>
                Contact
              </NavItem>
            </div>

            <div className="hidden justify-self-end lg:block">
              <SiteSearch />
            </div>

            {/* Mobile controls */}
            <div className="flex items-center justify-self-end gap-1 lg:hidden">
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen((value) => !value)
                  setMobileMenuOpen(false)
                }}
                aria-label={mobileSearchOpen ? "Close search" : "Show search"}
                aria-expanded={mobileSearchOpen}
                className="flex size-10 items-center justify-center rounded-md text-[#292D2B] hover:text-[#168447] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#168447]"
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
                className="flex size-10 items-center justify-center rounded-md text-[#292D2B] hover:text-[#168447] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#168447]"
              >
                {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
              </button>
            </div>
          </div>

          {mobileSearchOpen && (
            <div className="border-t border-[#E5EAE6] py-3 lg:hidden">
              <SiteSearch mobile />
            </div>
          )}
        </nav>

        {/* Mobile menu: an overlay panel under the bar, so a long menu scrolls instead of pushing the page */}
        {mobileMenuOpen && (
          <div className="lg:hidden">
            <button
              type="button"
              tabIndex={-1}
              aria-label="Close menu"
              onClick={closeMobileControls}
              className="absolute inset-x-0 top-full h-[100dvh] cursor-default bg-[#0c2214]/35"
            />
            <div
              id="mobile-navigation"
              className="absolute inset-x-0 top-full max-h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain border-b border-[#E5EAE6] bg-white px-4 pb-4 pt-1 shadow-lg shadow-[#183B2B]/10 sm:px-7"
            >
              <div className="flex flex-col">
                <NavItem to={routes.home} active={onHome && !activeSection} mobile onClick={closeMobileControls}>
                  Home
                </NavItem>
                <NavItem to={routes.about} active={aboutActive} mobile onClick={closeMobileControls}>
                  About
                </NavItem>
                <ServicesDropdown mobile onNavigate={closeMobileControls} />
                <NavItem
                  to={routes.partners}
                  active={location.pathname === routes.partners}
                  mobile
                  onClick={closeMobileControls}
                >
                  Partners
                </NavItem>
                <NavItem
                  to={routes.gallery}
                  active={location.pathname.startsWith(routes.gallery)}
                  mobile
                  onClick={closeMobileControls}
                >
                  Gallery
                </NavItem>
                <NavItem to={routes.blog} active={location.pathname.startsWith(routes.blog)} mobile onClick={closeMobileControls}>
                  Blog
                </NavItem>
                <NavItem to={routes.contact} active={contactActive} mobile onClick={closeMobileControls}>
                  Contact
                </NavItem>
              </div>
            </div>
          </div>
        )}
      </header>

      <Link
        to={routes.publicSurveys}
        className="survey-cta-pulse fixed bottom-4 right-3 z-40 inline-flex max-w-[calc(100vw-1.5rem)] items-center gap-2 rounded-full border border-white/40 bg-[#126C39]/80 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#183B2B]/20 backdrop-blur-sm transition-colors hover:bg-[#0F5A30]/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447] sm:bottom-6 sm:right-6 sm:px-5"
      >
        <ClipboardList aria-hidden="true" className="size-4 shrink-0" />
        <span>Participate in a Survey</span>
      </Link>
    </>
  )
}
