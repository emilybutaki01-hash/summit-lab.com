import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import { Navigate } from "react-router-dom"
import { CorporateHomePage } from "./CorporateHomePage"
import { WebsiteNavigation } from "@/website/navigation/WebsiteNavigation"
import { websiteRoutes } from "@/app/router/website-routes"
import { routes } from "@/config/routes.config"

describe("CorporateHomePage", () => {
  it("redirects the legacy trainings URL to the homepage section", () => {
    const legacyRoute = websiteRoutes.find(
      (route) => route.path === routes.legacyTrainings,
    )

    expect(legacyRoute?.element).toMatchObject({
      type: Navigate,
      props: { to: "/#home-trainings", replace: true },
    })
  })

  it("renders the homepage sections in order and preserves training destinations", () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/"]}>
        <CorporateHomePage />
      </MemoryRouter>,
    )
    const sectionIds = [
      "home-intro",
      "who-we-are",
      "services-title",
      "training-development",
      "consultancy-business-support",
      "calendar-updates",
      "clients",
    ]
    const positions = sectionIds.map((id) => markup.indexOf(`id="${id}"`))

    expect(positions.every((position) => position >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    const clientSectionMarkup = markup.slice(markup.indexOf('id="clients"'))
    const clientSectionPositions = [
      clientSectionMarkup.indexOf("TRUSTED BY ORGANISATIONS"),
      clientSectionMarkup.indexOf('src="/infrastructure-transport.jpg"'),
      clientSectionMarkup.indexOf("Our client portfolio reflects the relationships"),
      clientSectionMarkup.indexOf('aria-label="Client organisations"'),
      clientSectionMarkup.indexOf('aria-label="All Summit Lab clients"'),
    ]
    expect(clientSectionPositions.every((position) => position >= 0)).toBe(true)
    expect(clientSectionPositions).toEqual(
      [...clientSectionPositions].sort((a, b) => a - b),
    )
    expect(markup).toContain('href="/contact"')
    expect(markup).toContain("Inquire About Training")
    expect(markup).toContain("Inquire About Consultancy")
  })

  it("omits the training process section from the homepage", () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter>
        <CorporateHomePage />
      </MemoryRouter>,
    )

    for (const removedText of [
      "Our Process",
      "From Training Needs to Practical Development.",
      "Needs Discussion",
      "Programme Design",
      "Training Delivery",
      "Learning Application",
    ]) {
      expect(markup).not.toContain(removedText)
    }
  })

  it("shows the requested public navigation and sends Contact Us to the contact page", () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/"]}>
        <WebsiteNavigation />
      </MemoryRouter>,
    )
    const hrefs = ["/#home-intro", "/blog", "/gallery", "/contact"]
    const positions = hrefs.map((href) => markup.indexOf(`href="${href}"`))

    expect(positions.every((position) => position >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    expect(markup).not.toContain("Events &amp; Updates")
    expect(markup).not.toContain("About Us")
    expect(markup).not.toContain(">Partners<")
  })
})
