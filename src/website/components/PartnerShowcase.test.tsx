import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { sectors } from "@/website/data/clients";
import { PartnerShowcase } from "./PartnerShowcase";

describe("PartnerShowcase", () => {
  it("renders every client twice in a seamless marquee track", () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter>
        <PartnerShowcase />
      </MemoryRouter>,
    );
    const clients = sectors.flatMap((sector) => sector.organizations);

    expect(markup).toContain('aria-label="Client organisations"');
    expect(markup).toContain('aria-label="All Summit Lab clients"');
    expect(markup).toContain('class="client-marquee-track flex w-max motion-reduce:transform-none"');
    expect(markup).toContain('aria-hidden="true"');
    expect(markup).not.toContain('role="tablist"');
    expect(markup.match(/aria-haspopup="dialog"/g)).toHaveLength(clients.length * 2);
  });
});
