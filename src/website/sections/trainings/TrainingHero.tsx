import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, type Variants } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease } },
};

const trainingImages = [
  { src: "/img02.jpeg", alt: "Summit Lab professionals collaborating during a training session" },
  { src: "/imag01.jpeg", alt: "Summit Lab professional training session" },
  { src: "/training-workshop.jpg", alt: "Summit Lab workshop and professional development session" },
  { src: "/consultancy-office.jpg", alt: "Summit Lab consultancy team working together" },
] as const;

export default function TrainingHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const animate = !prefersReducedMotion;
  const [activeImage, setActiveImage] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const isInView = useInView(sectionRef, { amount: 0.3 });
  const motionProps = animate
    ? { initial: "hidden", animate: "show" }
    : { initial: false as const };

  useEffect(() => {
    if (!isInView || prefersReducedMotion) return;

    let interval: number | undefined;
    const timeout = window.setTimeout(() => {
      setActiveImage((current) => (current + 1) % trainingImages.length);
      interval = window.setInterval(() => {
        setActiveImage((current) => (current + 1) % trainingImages.length);
      }, 4000);
    }, 2000);

    return () => {
      window.clearTimeout(timeout);
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, [isInView, prefersReducedMotion]);

  const showPrevious = () => {
    setActiveImage((current) => (current - 1 + trainingImages.length) % trainingImages.length);
  };

  const showNext = () => {
    setActiveImage((current) => (current + 1) % trainingImages.length);
  };

  return (
    <section id="training-development" ref={sectionRef} className="relative isolate scroll-mt-24 overflow-hidden bg-[linear-gradient(110deg,#F3F7F3_0%,#E4EEE7_100%)] text-[#004B37]">
      <div className="mx-auto grid max-w-[1200px] gap-6 px-5 py-10 sm:px-8 sm:py-12 lg:min-h-[350px] lg:grid-cols-[48fr_52fr] lg:items-stretch lg:gap-[35px] lg:px-0 lg:py-0">
        <motion.div
          variants={container}
          {...motionProps}
          className="order-1 flex max-w-[550px] flex-col justify-center lg:order-1 lg:py-12"
        >
          <motion.div variants={item} className="flex min-w-0 items-center gap-3">
            <p className="shrink-0 whitespace-nowrap text-[13px] font-bold leading-tight tracking-[0.04em] text-[#004B37] sm:text-[20px] sm:tracking-[0.06em] lg:text-[28px]">
              Professional Training &amp; Development
            </p>
            <motion.span
              aria-hidden="true"
              initial={animate ? { scaleX: 0 } : false}
              animate={animate ? { scaleX: 1 } : false}
              transition={{ duration: animate ? 0.7 : 0, delay: 0.3, ease }}
              className="h-px min-w-0 flex-1 origin-left bg-[#A5CE39]"
            />
          </motion.div>

          <motion.h2
            variants={item}
            className="parallax-heading-2 mt-5 text-[30px] leading-[1.12] text-[#004B37] sm:text-[38px] lg:text-[46px]"
          >
            Training &amp; Development
          </motion.h2>

          <motion.p
            variants={item}
            className="parallax-copy mt-5 max-w-[500px] text-base leading-7 text-[#26463B] sm:text-lg sm:leading-8"
          >
            Summit Lab Training &amp; Consultancy provides practical learning
            opportunities that strengthen professional competence, leadership
            and organisational effectiveness.
          </motion.p>
        </motion.div>

        <motion.div
          initial={animate ? { clipPath: "inset(0 0 0 100%)" } : false}
          animate={animate ? { clipPath: "inset(0 0 0 0%)" } : false}
          transition={{ duration: animate ? 0.8 : 0, delay: 0.1, ease }}
          className="group relative order-2 aspect-[4/3] overflow-hidden lg:order-2 lg:aspect-auto lg:min-h-[360px] lg:[mask-image:linear-gradient(to_right,transparent_0,#000_18%)]"
          onTouchStart={(event) => {
            touchStartX.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            if (touchStartX.current === null) return;
            const distance = event.changedTouches[0].clientX - touchStartX.current;
            if (Math.abs(distance) > 45) {
              distance > 0 ? showPrevious() : showNext();
            }
            touchStartX.current = null;
          }}
        >
          {trainingImages.map((image, index) => (
            <motion.img
              key={image.src}
              src={image.src}
              alt={image.alt}
              initial={false}
              animate={{
                opacity: index === activeImage ? 1 : 0,
                scale: index === activeImage ? 1.04 : 1,
              }}
              transition={
                animate
                  ? { duration: 2, ease: "easeInOut" }
                  : { duration: 0 }
              }
              className="absolute inset-0 h-full w-full object-cover object-[30%_center]"
            />
          ))}

          <div className="absolute inset-x-0 bottom-4 flex items-center justify-between px-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
            <button
              type="button"
              onClick={showPrevious}
              aria-label="Show previous training image"
              className="rounded-full bg-[#183B2B]/80 px-3 py-2 text-lg leading-none text-white transition-colors hover:bg-[#A5CE39] hover:text-[#183B2B]"
            >
              ←
            </button>
            <div className="flex gap-1.5" aria-label="Training image slides">
              {trainingImages.map((image, index) => (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`Show training image ${index + 1}`}
                  aria-current={activeImage === index}
                  className={`h-2 w-2 rounded-full transition-colors ${activeImage === index ? "bg-[#A5CE39]" : "bg-white/70"}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={showNext}
              aria-label="Show next training image"
              className="rounded-full bg-[#183B2B]/80 px-3 py-2 text-lg leading-none text-white transition-colors hover:bg-[#A5CE39] hover:text-[#183B2B]"
            >
              →
            </button>
          </div>
        </motion.div>
      </div>

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-8 w-full sm:h-10"
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
      >
        <path d="M0 32C400 0 1040 0 1440 32V40H0Z" fill="#FFFFFF" />
      </svg>
    </section>
  );
}
