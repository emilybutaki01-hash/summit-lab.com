import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { ConsultancyMarketingSection } from "./ConsultancyMarketingSection"

describe("ConsultancyMarketingSection", () => {
  it("renders the public consultancy content", () => {
    const markup = renderToStaticMarkup(
      <ConsultancyMarketingSection showEngagement={false} />,
    )

    expect(markup).toContain("Our Consultancy Services")
    expect(markup).toContain("Consultancy &amp; Business Support")
    expect(markup).not.toContain("Public section preview")
    expect(markup).not.toContain("Review required before publication")
  })
})
