import {
  Award,
  BookOpenCheck,
  Compass,
  Lightbulb,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

/**
 * Editorial image with a scroll-triggered reveal and a gentle continuous zoom.
 * Disables animation entirely when the user prefers reduced motion.
 */
function RevealImage({
  src,
  alt,
  className,
}: {
  src: string
  alt: string
  className?: string
}) {
  const prefersReducedMotion = useReducedMotion() ?? false

  return (
    <motion.img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      initial={
        prefersReducedMotion
          ? false
          : { opacity: 0, y: 14 }
      }
      whileInView={
        prefersReducedMotion
          ? undefined
          : {
              opacity: 1,
              y: 0,
              transition: { duration: 0.5, ease: "easeOut" },
            }
      }
      viewport={{ once: true, amount: 0.2 }}
      animate={prefersReducedMotion ? undefined : { scale: [1, 1.035] }}
      transition={
        prefersReducedMotion
          ? undefined
          : { duration: 20, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }
      }
    />
  )
}

const workStories = [
  {
    image: "/ligh.jpeg",
    alt: "A professional working at a desk in a shared office.",
    label: "Professional practice",
    title: "Understanding work in context",
    description:
      "We take time to understand the organisation, the people involved and the challenges that need to be addressed before recommending an intervention.",
  },
  {
    image: "/operations.jpg",
    alt: "A professional seated in an office.",
    label: "People and organisations",
    title: "Putting people at the centre",
    description:
      "Our training, consultancy and specialised business services are designed to support the needs of individuals and organisations.",
  },
  {
    image: "/link.jpeg",
    alt: "A professional using a laptop in a workplace.",
    label: "Organisational capability",
    title: "Building practical capability",
    description:
      "We help organisations develop the people, capabilities and systems they need to perform better and achieve lasting results.",
  },
]

const philosophyPoints = [
  "Understanding client requirements and organisational objectives.",
  "Identifying relevant areas for improvement and development.",
  "Designing customised programmes and interventions.",
  "Delivering practical, engaging and relevant learning experiences.",
  "Supporting the application of acquired knowledge and skills.",
]

type CoreValue = {
  icon: LucideIcon
  title: string
  description: string
  span: string // desktop column span in a six-column grid
}

const coreValues: CoreValue[] = [
  {
    icon: Award,
    title: "Commitment",
    description:
      "We take responsibility for our work and remain dedicated to meeting client expectations through professional conduct, consistency and a genuine interest in the outcomes of every engagement.",
    span: "lg:col-span-2",
  },
  {
    icon: Target,
    title: "Quality",
    description:
      "We value high standards in programme design, service delivery and professional relationships. Our aim is to provide work that is relevant, carefully delivered and useful to the people we serve.",
    span: "lg:col-span-2",
  },
  {
    icon: BookOpenCheck,
    title: "Knowledge",
    description:
      "We recognise knowledge as a foundation for informed decisions, professional growth and organisational development. We encourage continuous learning and the practical application of expertise.",
    span: "lg:col-span-2",
  },
  {
    icon: Lightbulb,
    title: "Creativity",
    description:
      "We encourage fresh thinking and approaches that make learning engaging, solutions relevant and complex ideas easier to understand and apply.",
    span: "lg:col-span-3",
  },
  {
    icon: Sparkles,
    title: "Innovation",
    description:
      "We embrace new ideas, improved methods and changing workplace demands to ensure that our programmes and services remain responsive to the needs of our clients.",
    span: "lg:col-span-3",
  },
]

/* Small label that sits above headings */
function Eyebrow({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <p
      className={`text-xs font-bold uppercase tracking-[0.16em] ${
        light ? "text-[#A5CE39]" : "text-[#168447]"
      }`}
    >
      {children}
    </p>
  )
}

export function AboutSection({ standalone = false }: { standalone?: boolean }) {
  const MainHeading = standalone ? "h1" : "h2"

  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-24 bg-white">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        {/* ───────── Intro + philosophy ───────── */}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,.85fr)] lg:gap-16">
          <div>
            <div className="flex items-center gap-4">
              <Eyebrow>About Summit Lab</Eyebrow>
              <span aria-hidden className="hidden h-px w-24 bg-[#168447]/40 sm:block" />
            </div>

            {/* Main heading: 28px on mobile, 30px tablet, 36px desktop */}
            <MainHeading
              id="about-title"
              className="mt-4 max-w-2xl font-serif text-[1.75rem] font-semibold leading-[1.2] tracking-tight text-[#183B2B] sm:text-3xl lg:text-4xl"
            >
              Developing People and Advancing Organisational Capability
            </MainHeading>

            <div className="mt-6 max-w-2xl space-y-5 text-base leading-7 text-[#52665A]">
              <p className="text-lg leading-8 text-[#2F473A]">
                Summit Lab Training &amp; Consultancy is dedicated to helping individuals and
                organisations improve their effectiveness through professional training,
                consultancy and specialised business services.
              </p>
              <p>
                We recognise that the performance of an organisation is shaped by several
                interconnected factors, including employee competence, leadership, communication,
                workplace culture, operational processes and the ability to adapt to changing
                business environments.
              </p>
              <p>
                Our work is therefore not limited to delivering training sessions. We seek to
                understand the wider organisational context in which a particular need arises and
                provide solutions that address the actual requirements of the client.
              </p>
              <p>
                We serve organisations ranging from small businesses to government institutions,
                adapting our programmes and professional support to suit different organisational
                structures, objectives and working environments.
              </p>
            </div>
          </div>

          <aside
            aria-label="Our philosophy"
            className="h-fit rounded-2xl border border-[#168447]/15 border-l-4 border-l-[#A5CE39] bg-[#EEF6EE] p-6 sm:p-8 lg:sticky lg:top-28"
          >
            <div className="flex size-11 items-center justify-center rounded-xl bg-[#168447] text-white">
              <Compass aria-hidden="true" className="size-5" />
            </div>
            <div className="mt-5">
              <Eyebrow>Our Philosophy</Eyebrow>
            </div>
            <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-[#183B2B] sm:text-2xl">
              Understanding Before Recommending.
            </h3>
            <p className="mt-4 text-sm font-semibold leading-6 text-[#292D2B]">
              Effective solutions begin with understanding.
            </p>
            <p className="mt-3 text-sm leading-6 text-[#52665A]">
              Before recommending a training programme or consultancy intervention, it is
              important to understand the organisation, the people involved and the challenges
              that need to be addressed.
            </p>
            <h4 className="mt-6 text-sm font-bold text-[#183B2B]">This informs our approach to:</h4>
            <ul className="mt-3 space-y-3">
              {philosophyPoints.map((point) => (
                <li key={point} className="flex gap-3 text-sm leading-6 text-[#52665A]">
                  <span
                    aria-hidden="true"
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-[#168447]"
                  />
                  {point}
                </li>
              ))}
            </ul>
          </aside>
        </div>

        {/* ───────── Work in practice ───────── */}
        <div className="mt-16 space-y-12 lg:mt-20 lg:space-y-16">
          {workStories.map((story, index) => {
            const image = (
              <figure
                key={`${story.image}-photo`}
                className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E5EAE6] bg-[#F3F8F4] shadow-sm"
              >
                <RevealImage
                  src={story.image}
                  alt={story.alt}
                  className="h-full w-full object-cover"
                />
              </figure>
            )
            const copy = (
              <div key={`${story.image}-copy`} className="self-center py-2 lg:px-3">
                <Eyebrow>{story.label}</Eyebrow>
                <h3 className="mt-3 max-w-xl font-serif text-2xl font-semibold leading-tight text-[#183B2B] sm:text-3xl">
                  {story.title}
                </h3>
                <p className="mt-4 max-w-xl text-base leading-7 text-[#52665A]">
                  {story.description}
                </p>
              </div>
            )

            return (
              <article
                key={story.image}
                className="grid items-center gap-6 lg:grid-cols-2 lg:gap-12"
              >
                {index % 2 === 0 ? [copy, image] : [image, copy]}
              </article>
            )
          })}
        </div>

        {/* ───────── Professional commitment ───────── */}
        <div className="mt-14 grid gap-5 rounded-2xl bg-[#F3F8F4] p-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-7 sm:p-8">
          <div className="flex size-12 items-center justify-center rounded-full bg-[#168447] text-white">
            <Award aria-hidden="true" className="size-6" />
          </div>
          <div>
            <Eyebrow>Our Professional Commitment</Eyebrow>
            <p className="mt-2 max-w-4xl text-base leading-7 text-[#52665A]">
              Summit Lab is registered with the National Industrial Training Authority (NITA),
              Licence No. 1013. This registration forms part of our professional identity as a
              training and development provider. We are committed to maintaining quality,
              professionalism and relevance in the services we provide.
            </p>
          </div>
        </div>

        {/* ───────── Vision & Mission ───────── */}
        <div className="mt-16">
          <div className="max-w-2xl">
            <Eyebrow>Our Direction</Eyebrow>
            <h3 className="subsection-title mt-3 font-serif text-[#183B2B]">
              Vision &amp; Mission
            </h3>
          </div>
          <div className="mt-7 grid gap-5 lg:grid-cols-2">
            <article className="rounded-2xl border border-[#DDE8DD] bg-[#F7FAF7] p-6 sm:p-8">
              <Eyebrow>Vision</Eyebrow>
              <h4 className="mt-3 font-serif text-xl font-semibold leading-7 text-[#183B2B]">
                To be Africa&apos;s preferred one-stop provider of customised training solutions
                for organisations and individuals
              </h4>
              <p className="mt-4 text-sm leading-6 text-[#52665A]">
                We aspire to contribute to a more capable workforce by making relevant, practical
                and accessible professional development available to people and organisations
                across Africa.
              </p>
            </article>

            <article className="relative overflow-hidden rounded-2xl bg-[#183B2B] p-6 text-white sm:p-8">
              <svg
                aria-hidden
                viewBox="0 0 600 160"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full"
              >
                <path
                  fill="#168447"
                  fillOpacity="0.35"
                  d="M0 80C120 30 240 120 380 85S540 30 600 70V160H0Z"
                />
                <path
                  fill="#A5CE39"
                  fillOpacity="0.18"
                  d="M0 120C140 85 260 150 400 125S540 95 600 120V160H0Z"
                />
              </svg>
              <div className="relative">
                <Eyebrow light>Mission</Eyebrow>
                <h4 className="mt-3 font-serif text-xl font-semibold leading-7">
                  To deliver innovative, creative and customised training that meets real needs,
                  develops capabilities and inspires greatness
                </h4>
                <p className="mt-4 pb-8 text-sm leading-6 text-white/85">
                  Our mission is centred on understanding the specific needs of our clients and
                  translating them into learning experiences that strengthen professional
                  competence and encourage continuous improvement.
                </p>
              </div>
            </article>
          </div>

        </div>

        {/* ───────── Core values ───────── */}
        <div className="mt-16">
          <div className="max-w-2xl">
            <Eyebrow>What guides us</Eyebrow>
            <h3 className="subsection-title mt-3 font-serif text-[#183B2B]">
              Our Core Values
            </h3>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {coreValues.map(({ icon: Icon, title, description, span }) => (
              <article
                key={title}
                className={`group rounded-2xl border border-[#E5EAE6] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#168447]/40 hover:bg-[#F7FAF7] hover:shadow-md hover:shadow-[#183B2B]/5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${span}`}
              >
                <div className="flex size-11 items-center justify-center rounded-xl bg-[#EAF4EA] text-[#168447] transition-colors group-hover:bg-[#168447] group-hover:text-white">
                  <Icon aria-hidden="true" className="size-5" />
                </div>
                <h4 className="mt-5 font-serif text-xl font-semibold text-[#183B2B]">{title}</h4>
                <p className="mt-3 text-sm leading-6 text-[#52665A]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}