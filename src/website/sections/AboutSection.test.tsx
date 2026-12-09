import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { AboutSection } from "./AboutSection"

describe("AboutSection", () => {
  it("omits the philosophy panel while retaining the full-width introduction", () => {
    const markup = renderToStaticMarkup(<AboutSection />)

    expect(markup).toContain("Developing People and Advancing Organisational Capability")
    expect(markup).toContain("Summit Lab Training &amp; Consultancy")
    expect(markup).not.toContain("Our Philosophy")
    expect(markup).not.toContain("Understanding Before Recommending.")
    expect(markup).not.toContain("Effective solutions begin with understanding.")
    expect(markup).not.toContain("This informs our approach to:")
  })
})
