import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import { HeroSection } from "./HeroSection"

describe("HeroSection", () => {
  it("links the service CTA to homepage training and retains the Training and Consultancy links", () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter>
        <HeroSection />
      </MemoryRouter>,
    )

    expect(markup.match(/href="\/#home-trainings"/g)).toHaveLength(2)
    expect(markup).toContain('href="/consultancy"')
    expect(markup).not.toContain('href="/gallery"')
  })
})
