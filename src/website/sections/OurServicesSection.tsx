import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useInView, useReducedMotion } from "motion/react";
import { routes } from "@/config/routes.config";
import { useSectionParallax } from "@/shared/hooks/use-section-parallax";

const trainingGroups = [
  ["Cross-cultural and language skills", ["Chinese Culture and Work Ethics", "English and Swahili Language Training"]],
  ["Safety and technical skills", ["Occupational Safety and Health", "Technical and Trade Training, including masonry, carpentry, plumbing, steel fixing and welding"]],
  ["People and business performance", ["Employee motivation", "Management and leadership development", "Marketing and sales programmes", "Customer service"]],
] as const;

const consultancyGroups = [
  ["Language", ["Chinese Translation, spoken and written"]],
  ["People and organisation", ["Human Resource Audits, Training and Recruitment", "Staff Management"]],
  ["Business and market", ["Business Surveys", "Product Activation"]],
  ["Compliance and sustainability", ["Energy Audits", "NEMA Environmental Impact Assessment Audits"]],
] as const;

const trainingImages = [
  { src: "/img02.jpeg", alt: "Summit Lab professionals collaborating during a training session" },
  { src: "/imag01.jpeg", alt: "Summit Lab professional training session" },
  { src: "/training-workshop.jpg", alt: "Summit Lab workshop and professional development session" },
] as const;

const consultancyImages = [
  { src: "/consultancy-office.jpg", alt: "Professional consultancy workspace" },
  { src: "/operations.jpg", alt: "Summit Lab operations and professional support" },
  { src: "/infrastructure-transport.jpg", alt: "Summit Lab consultancy project environment" },
] as const;

const ease = [0.22, 1, 0.36, 1] as const;

function ImageCarousel({ images, label }: { images: readonly { src: string; alt: string }[]; label: string }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const isInView = useInView(sectionRef, { amount: 0.3 });

  useEffect(() => {
    if (!isInView || prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setActiveImage((current) => (current + 1) % images.length);
    }, 4000);
    return () => window.clearInterval(interval);
  }, [images.length, isInView, prefersReducedMotion]);

  const showPrevious = () => setActiveImage((current) => (current - 1 + images.length) % images.length);
  const showNext = () => setActiveImage((current) => (current + 1) % images.length);

  return (
    <div
      ref={sectionRef}
      className="group relative aspect-[4/3] overflow-hidden lg:aspect-auto lg:min-h-[390px] lg:[mask-image:linear-gradient(to_right,transparent_0,#000_18%)]"
      onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }}
      onTouchEnd={(event) => {
        if (touchStartX.current === null) return;
        const distance = event.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(distance) > 45) distance > 0 ? showPrevious() : showNext();
        touchStartX.current = null;
      }}
    >
      {images.map((image, index) => (
        <motion.img
          key={image.src}
          src={image.src}
          alt={image.alt}
          initial={false}
          animate={{ opacity: index === activeImage ? 1 : 0, scale: index === activeImage ? 1.04 : 1 }}
          transition={prefersReducedMotion ? { duration: 0 } : { duration: 2, ease: "easeInOut" }}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      ))}
      <div className="absolute inset-x-0 bottom-4 flex items-center justify-between px-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
        <button type="button" onClick={showPrevious} aria-label={`Show previous ${label} image`} className="rounded-full bg-[#183B2B]/80 px-3 py-2 text-lg leading-none text-white transition-colors hover:bg-[#A5CE39] hover:text-[#183B2B]">←</button>
        <div className="flex gap-1.5" aria-label={`${label} image slides`}>
          {images.map((image, index) => (
            <button key={image.src} type="button" onClick={() => setActiveImage(index)} aria-label={`Show ${label} image ${index + 1}`} aria-current={activeImage === index} className={`h-2 w-2 rounded-full transition-colors ${activeImage === index ? "bg-[#A5CE39]" : "bg-white/70"}`} />
          ))}
        </div>
        <button type="button" onClick={showNext} aria-label={`Show next ${label} image`} className="rounded-full bg-[#183B2B]/80 px-3 py-2 text-lg leading-none text-white transition-colors hover:bg-[#A5CE39] hover:text-[#183B2B]">→</button>
      </div>
    </div>
  );
}

function ServiceGroups({ groups }: { groups: readonly (readonly [string, readonly string[]])[] }) {
  return (
    <div className="space-y-5">
      {groups.map(([title, items]) => (
        <div key={title}>
          <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-[#168447]">{title}</h4>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {items.map((item) => <li key={item} className="rounded-lg border border-[#DCE5DC] bg-[#F7F9F6] px-4 py-3 text-sm font-medium leading-snug text-[#183B2B] transition-colors hover:border-[#168447] hover:bg-[#A5CE39]">{item}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}

function ServiceCopy({ children }: { children: ReactNode }) {
  return <div className="parallax-copy mt-5 max-w-[540px] space-y-3 text-base leading-7 text-[#26463B] sm:text-lg sm:leading-8">{children}</div>;
}

export function OurServicesSection() {
  const { ref, style } = useSectionParallax<HTMLElement>(14);
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <section ref={ref} id="about" aria-labelledby="services-title" className="relative scroll-mt-24 overflow-hidden bg-[#F7F9F6] text-[#183B2B]">
      <motion.div style={style} className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <motion.div initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.45, ease }}>
          <div className="flex items-center gap-4 border-b border-[#DCE5DC] pb-3">
            <h2 id="services-title" className="parallax-heading-2 uppercase text-[#004B37]">Our Services</h2>
            <span aria-hidden="true" className="h-0.5 flex-1 bg-[#168447]" />
          </div>
          <div className="mt-8 max-w-4xl">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#168447]">What We Do</p>
            <h3 className="parallax-heading-2 mt-3 text-[#183B2B]">Professional Services. Practical Solutions. Lasting Value.</h3>
            <p className="parallax-copy mt-4 text-[#274234]">Organisations need capable people, effective management and access to relevant professional expertise to achieve their objectives.</p>
            <p className="parallax-copy mt-3 text-[#274234]">Summit Lab provides both sides of that need: training that develops your people, and specialised consultancy that strengthens how your organisation operates.</p>
          </div>
        </motion.div>

        <div id="training-development" className="mt-14 scroll-mt-24 overflow-hidden rounded-2xl bg-[linear-gradient(110deg,#F3F7F3_0%,#E4EEE7_100%)]">
          <div className="grid gap-8 lg:grid-cols-[48fr_52fr] lg:items-stretch lg:gap-10">
            <div className="flex flex-col justify-center px-5 py-8 sm:px-8 lg:py-12">
              <div className="flex min-w-0 items-center gap-3"><p className="shrink-0 text-[20px] font-bold leading-tight tracking-[0.04em] text-[#004B37] lg:text-[28px]">Professional Training &amp; Development</p><span aria-hidden="true" className="h-px min-w-0 flex-1 bg-[#A5CE39]" /></div>
              <h3 className="parallax-heading-2 mt-5 text-[30px] leading-[1.12] text-[#004B37] sm:text-[38px]">Training &amp; Development</h3>
              <ServiceCopy><p>Practical learning that strengthens professional competence, leadership and organisational effectiveness, for employees, management and executives alike.</p></ServiceCopy>
              <div className="mt-7"><ServiceGroups groups={trainingGroups} /></div>
              <Link to={routes.contact} className="mt-8 inline-flex min-h-11 w-fit items-center justify-center rounded-md bg-[#A5CE39] px-5 py-2.5 text-sm font-semibold text-[#004B37] transition-colors hover:bg-[#B7DA5A]">Inquire About Training</Link>
            </div>
            <ImageCarousel images={trainingImages} label="training" />
          </div>
        </div>

        <div id="consultancy-business-support" className="mt-10 scroll-mt-24 overflow-hidden rounded-2xl bg-[linear-gradient(110deg,#F3F7F3_0%,#E4EEE7_100%)]">
          <div className="grid gap-8 lg:grid-cols-[48fr_52fr] lg:items-stretch lg:gap-10">
            <div className="flex flex-col justify-center px-5 py-8 sm:px-8 lg:py-12">
              <div className="flex min-w-0 items-center gap-3"><p className="shrink-0 text-[20px] font-bold leading-tight tracking-[0.04em] text-[#004B37] lg:text-[28px]">Consultancy &amp; Specialised Services</p><span aria-hidden="true" className="h-px min-w-0 flex-1 bg-[#A5CE39]" /></div>
              <h3 className="parallax-heading-2 mt-5 text-[30px] leading-[1.12] text-[#004B37] sm:text-[38px]">Our Consultancy Services</h3>
              <ServiceCopy><p>Sometimes the answer is not a training course. We work alongside your team to understand your needs, address operational challenges and identify where improvement is possible, whether that means strengthening workforce practices, evaluating business performance, carrying out specialised assessments or supporting research.</p></ServiceCopy>
              <div className="mt-7"><ServiceGroups groups={consultancyGroups} /></div>
              <Link to={routes.contact} className="mt-8 inline-flex min-h-11 w-fit items-center justify-center rounded-md bg-[#A5CE39] px-5 py-2.5 text-sm font-semibold text-[#004B37] transition-colors hover:bg-[#B7DA5A]">Inquire About Consultancy</Link>
            </div>
            <ImageCarousel images={consultancyImages} label="consultancy" />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
