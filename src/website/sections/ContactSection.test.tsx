import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import { ContactSection } from "./ContactSection"

describe("ContactSection enquiry prefill", () => {
  it("uses the selected category and offering from navigation state", () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter
        initialEntries={[
          {
            pathname: "/contact",
            state: {
              enquiryPrefill: {
                service: "Training & Development",
                subject: "Training enquiry: Leadership programme",
                message: "I would like to reserve a seat for the Leadership programme.",
              },
            },
          },
        ]}
      >
        <ContactSection />
      </MemoryRouter>,
    )

    expect(markup).toContain('id="contact-form"')
    expect(markup).toContain('value="Training &amp; Development"')
    expect(markup).toContain('value="Training enquiry: Leadership programme"')
    expect(markup).toContain(
      "I would like to reserve a seat for the Leadership programme.",
    )
  })

  it("ignores an unknown preselected contact category", () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter
        initialEntries={[
          {
            pathname: "/contact",
            state: { enquiryPrefill: { service: "Unknown category" } },
          },
        ]}
      >
        <ContactSection />
      </MemoryRouter>,
    )

    expect(markup).toContain('id="contact-form"')
    expect(markup).not.toContain('value="Unknown category"')
  })
})
