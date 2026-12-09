import { motion } from "motion/react";
import { PartnerShowcase } from "@/website/components/PartnerShowcase";

const sectorImages = [
  {
    src: "/infrastructure-transport.jpg",
    alt: "Construction and infrastructure project",
    caption: "Construction",
  },
  {
    src: "/Jacaranda Hotels.jpeg",
    alt: "Jacaranda Hotels logo",
    caption: "Hospitality",
  },
  {
    src: "/Stagematt Supermarket.jpeg",
    alt: "Stanmatt Supermarket logo",
    caption: "Supermarket",
  },
] as const;

export function ClientsSection() {
  return (
    <section id="clients" aria-labelledby="clients-title" className="scroll-mt-24 overflow-x-clip bg-white">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-4xl text-center">
          <h2 id="clients-title" className="parallax-heading-2 text-[#064B3B]">
            TRUSTED BY ORGANISATIONS
          </h2>
        </div>

        <div className="mt-8 grid w-full max-w-none gap-6 sm:grid-cols-3">
          {sectorImages.map((sector, index) => (
            <motion.figure
              key={sector.caption}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: index * 0.08 }}
              className="min-w-0 overflow-hidden rounded-xl border border-[#DDE2DD] bg-[#F3F7F3] shadow-sm"
            >
              <div className="h-56 overflow-hidden sm:h-64 lg:h-72">
                <img
                  src={sector.src}
                  alt={sector.alt}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="parallax-copy px-4 py-3 text-center font-semibold text-[#26463B]">
                {sector.caption}
              </figcaption>
            </motion.figure>
          ))}
        </div>

        <div className="mx-auto mt-10 max-w-4xl text-center">
          <h3 className="parallax-heading-2 text-[#064B3B]">
            Building Professional Relationships Across Sectors
          </h3>
          <div className="parallax-copy mt-5 space-y-4 text-justify text-[#082F2A]">
            <p>Organisations operate in different environments and face different professional and operational demands.</p>
            <p>Our client portfolio reflects the relationships we have established with organisations across diverse sectors, including public institutions and private enterprises.</p>
            <p>Through our training, consultancy and specialised services, we value the opportunity to contribute to the development of people and the capabilities of the organisations we work with.</p>
            <p>Every professional engagement represents an opportunity to understand different organisational needs, share expertise and support meaningful progress.</p>
          </div>
        </div>

        <h3 className="parallax-heading-2 mx-auto mt-12 max-w-4xl text-center text-[#064B3B]">
          Organisations We Have Had the Opportunity to Work With
        </h3>

        <div className="mt-8">
          <PartnerShowcase />
        </div>
      </div>
    </section>
  );
}
