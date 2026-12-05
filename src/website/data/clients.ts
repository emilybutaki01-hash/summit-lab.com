export interface PartnerOrganization {
  name: string;
  logo: string;
}

interface PartnerSector {
  id: string;
  tabLabel: string;
  title: string;
  organizations: PartnerOrganization[];
}

export const sectors: PartnerSector[] = [
  {
    id: "infrastructure",
    tabLabel: "Infrastructure & Transport",
    title: "Infrastructure, Construction & Transport",
    organizations: [
      {
        name: "China Road & Bridge Corporation",
        logo: "/CRBC_Corporate_Logo.png",
      },
      {
        name: "China Communications Construction Company",
        logo: "/China_communication .png",
      },
      {
        name: "Kenya Rural Roads Authority (KeRRA)",
        logo: "/KeRRA – Kenya .png",
      },
      {
        name: "Ministry of Infrastructure",
        logo: "/Ministry of-Infrastructure.jpg",
      },
    ],
  },
  {
    id: "government",
    tabLabel: "Government & Public Institutions",
    title: "Government & Public Institutions",
    organizations: [
      {
        name: "National Social Security Fund (NSSF)",
        logo: "/NSSF.png",
      },
      {
        name: "Narok County Government",
        logo: "/Narok County.jpeg",
      },
      {
        name: "Turkana County Government",
        logo: "/Turkana County.jpeg",
      },
      {
        name: "Kwale County Government",
        logo: "/Kwale County.jpeg",
      },
    ],
  },
  {
    id: "manufacturing",
    tabLabel: "Manufacturing, Telecommunications & Technology",
    title: "Manufacturing, Telecommunications & Technology",
    organizations: [
      {
        name: "Huawei",
        logo: "/Huawei.jpeg",
      },
      {
        name: "Bidco Africa",
        logo: "/Bidco Africa.jpeg",
      },
    ],
  },
  {
    id: "hospitality",
    tabLabel: "Hospitality, Security & Professional Services",
    title: "Hospitality, Security & Professional Services",
    organizations: [
      {
        name: "Jacaranda Hotels",
        logo: "/Jacaranda Hotels.jpeg",
      },
      {
        name: "G4S",
        logo: "/G4S.png",
      },
      {
        name: "Staggmatt Supermarket",
        logo: "/Stagematt Supermarket.jpeg",
      },
      {
        name: "Insight Management Consultants",
        logo: "/Insight_Management_Consultants.png",
      },
    ],
  },
];

/** Every organisation logo across all sectors, deduplicated by name. */
export const allPartnerOrganizations: PartnerOrganization[] = Array.from(
  new Map(
    sectors.flatMap((sector) =>
      sector.organizations.map((organization) => [organization.name, organization])
    )
  ).values()
);
