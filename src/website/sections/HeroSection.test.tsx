import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import { HeroSection } from "./HeroSection"

describe("HeroSection", () => {
  it("links the service CTA and retains the Training and Consultancy links", () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter>
        <HeroSection />
      </MemoryRouter>,
    )

    expect(markup.match(/href="\/#home-trainings"/g)).toHaveLength(1)
    expect(markup).toContain('href="/#services-title"')
    expect(markup).toContain('href="/consultancy"')
    expect(markup).not.toContain('href="/gallery"')
  })

  it("places the image between the heading and description on small screens only", () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter>
        <HeroSection />
      </MemoryRouter>,
    )

    expect(markup).toMatch(/<h1 class="[^"]*order-2[^"]*lg:order-none/)
    expect(markup).toMatch(/alt="Summit Lab Training and Consultancy"[^>]*class=/)
    expect(markup).toContain("order-3 relative mx-auto my-6")
    expect(markup).toMatch(/<p class="[^"]*order-4[^"]*lg:order-none/)
    expect(markup).toContain("lg:grid-cols-2")
    expect(markup).toContain("contents lg:relative lg:z-10 lg:flex")
    expect(markup).toContain("items-start lg:items-center")
    expect(markup).toContain("pt-24")
    expect(markup).toContain("lg:pt-10 lg:pb-10")
    expect(markup).toContain("md:h-32 lg:h-40")
  })
})
