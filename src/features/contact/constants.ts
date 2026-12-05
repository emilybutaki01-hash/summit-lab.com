import { Mail, MapPin, Phone } from "lucide-react"
import type { LucideIcon } from "lucide-react"

export const SERVICE_OPTIONS = [
  "Training & Development",
  "Consultancy",
  "Research & Business Surveys",
  "Technical Training",
  "Translation",
  "Other Services",
] as const

type ContactDetail =
  | { icon: LucideIcon; label: string; value: string; href?: string }
  | { icon: LucideIcon; label: string; links: ReadonlyArray<{ value: string; href: string }> }

export const CONTACT_DETAILS: ReadonlyArray<ContactDetail> = [
  {
    icon: MapPin,
    label: "Our address",
    value: "P.O. BOX 68013-00200, Karen, Mbundu Complex, Nairobi, Kenya",
  },
  {
    icon: Phone,
    label: "Telephone",
    links: [
      { value: "0729 805 915", href: "tel:+254729805915" },
      { value: "0722 352 911", href: "tel:+254722352911" },
    ],
  },
  {
    icon: Mail,
    label: "Email",
    value: "info@summitlabconsultancy.co.ke",
    href: "mailto:info@summitlabconsultancy.co.ke",
  },
]
