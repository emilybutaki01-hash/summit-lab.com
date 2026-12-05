import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import { HeroSection } from "./HeroSection"

describe("HeroSection", () => {
  it("links Training and Consultancy to their existing public pages", () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter>
        <HeroSection />
      </MemoryRouter>,
    )

    expect(markup).toContain('href="/trainings"')
    expect(markup).toContain('href="/consultancy"')
    expect(markup).not.toContain('href="/services/')
  })
})
