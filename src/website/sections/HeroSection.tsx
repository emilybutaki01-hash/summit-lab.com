import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { routes } from "@/config/routes.config";
import { useWebsitePreferences } from "@/website/context/WebsitePreferences";

const HERO_BG_SRC = "/summitHero.png";

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const { t } = useWebsitePreferences();

  const currentHour = new Date().getHours();

  const greeting =
    currentHour < 12
      ? "Good morning, welcome to Summit Lab."
      : currentHour < 17
        ? "Good afternoon, welcome to Summit Lab."
        : "Good evening, welcome to Summit Lab.";

  const reveal = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.8,
            delay,
            ease: "easeOut" as const,
          },
        };

  return (
    <section
      id="home-intro"
      className="
        relative isolate flex min-h-[100svh] items-start lg:items-center
        overflow-hidden scroll-mt-24
        bg-[#F7F8F6] text-white
      "
    >
      <div
        aria-hidden="true"
        className="
          absolute inset-0
          bg-[radial-gradient(ellipse_at_78%_45%,rgba(22,132,71,0.52),transparent_48%),linear-gradient(120deg,#003b2d_0%,#07543c_55%,#0b382d_100%)]
        "
      />

      <div
        className="
          relative z-10
          mx-auto grid w-full max-w-[1600px]
          grid-cols-1 items-center
          gap-0 px-[4.5%] pt-24 pb-40
          lg:grid-cols-2 lg:gap-12
          lg:pt-10 lg:pb-10
        "
      >
        {/* LEFT: HERO CONTENT */}
        <div className="contents lg:relative lg:z-10 lg:flex lg:flex-col lg:items-start">

          {/* Greeting */}
          <motion.p
            {...reveal(0.1)}
            className="
              order-1
              mb-5 flex items-center gap-2.5
              text-sm font-semibold uppercase
              tracking-[0.16em] text-[#C5E7A0]
              lg:order-none
            "
          >
            <span className="h-[2px] w-7 bg-[#A5CE39]" />
            {t(greeting)}
          </motion.p>

          {/* Main heading */}
          <motion.h1
            {...reveal(0.2)}
            className="
              order-2
              max-w-[720px]
              font-sans text-[38px] font-semibold
              leading-[1.13] tracking-[-0.035em]
              text-white
              sm:text-[48px]
              md:text-[54px]
              lg:text-[clamp(44px,3.6vw,66px)]
              lg:order-none
            "
          >
            {t("We build skills, strengthen organisations and")}{" "}
            <span className="text-[#A5CE39]">
              {t("inspire excellence.")}
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            {...reveal(0.35)}
            className="
              order-4
              mt-7 max-w-[690px]
              text-base font-normal leading-[1.75]
              text-white/85
              sm:text-lg
              lg:text-[19px]
              lg:order-none
            "
          >
            {t(
              "We help organisations develop the people, capabilities and systems they need to perform better and achieve lasting results."
            )}
          </motion.p>

          {/* CTA with dotted decoration */}
          <motion.div
            {...reveal(0.5)}
            className="
              order-5
              relative mt-12 mb-3
              flex items-center justify-center
              px-9 py-8
              lg:order-none
            "
          >
            {/* Dotted background */}
            <span
              aria-hidden="true"
              className="
                absolute inset-0
                bg-[radial-gradient(#A5CE39_2px,transparent_2px)]
                [background-size:22px_22px]
                opacity-80
              "
            />

            {/* CTA */}
            <Link
              to={`${routes.home}#services-title`}
              state={{ scrollBehavior: "smooth" }}
              className="
                relative z-10 inline-flex
                min-h-[58px] items-center justify-center
                rounded-full
                border border-white
                bg-white
                px-9 py-3
                text-base font-semibold
                tracking-wide text-[#004B37]
                shadow-sm
                transition-all duration-300
                hover:-translate-y-1
                hover:border-[#A5CE39]
                hover:bg-[#A5CE39]
                hover:shadow-lg
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#A5CE39]
                focus-visible:ring-offset-2
              "
            >
              {t("Explore our services")}
            </Link>
          </motion.div>

          {/* Service links */}
          <motion.div
            {...reveal(0.65)}
            className="
              order-6
              mt-5 flex flex-wrap items-center
              gap-x-5 gap-y-3
              text-sm font-semibold
              uppercase tracking-[0.12em]
              text-white
              lg:order-none
            "
          >
            <Link
              to={routes.trainings}
              className="
                transition-colors duration-200
                hover:text-[#168447]
              "
            >
              {t("Trainings")}
            </Link>

            <span className="text-[#A5CE39]">·</span>

            <Link
              to={routes.consultancy}
              className="
                transition-colors duration-200
                hover:text-[#168447]
              "
            >
              {t("Consultancy")}
            </Link>
          </motion.div>
        </div>

        {/* RIGHT: HERO IMAGE COMPOSITION */}
        <motion.div
          initial={
            prefersReducedMotion
              ? false
              : {
                  opacity: 0,
                  x: -220,
                  scale: 0.94,
                }
          }
          animate={{
            opacity: 1,
            x: 0,
            scale: 1,
          }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  opacity: {
                    duration: 1.1,
                    delay: 0.65,
                    ease: "easeOut",
                  },
                  x: {
                    duration: 1.5,
                    delay: 0.65,
                    ease: [0.22, 1, 0.36, 1],
                  },
                  scale: {
                    duration: 1.5,
                    delay: 0.65,
                    ease: [0.22, 1, 0.36, 1],
                  },
                }
          }
          className="
            order-3 relative mx-auto my-6
            w-full max-w-[760px]
            lg:ml-auto
            lg:order-none lg:my-0
          "
        >
          {/* Top decorative corporate block */}
          <motion.div
            aria-hidden="true"
            animate={
              prefersReducedMotion
                ? {}
                : { y: [0, -5, 0] }
            }
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="
              absolute -top-[9%] right-[42%]
              h-[17%] w-[62%]
              rounded-tl-[28px] rounded-tr-[28px]
              bg-[#168447]
            "
          />

          {/* Bottom decorative corporate block */}
          <motion.div
            aria-hidden="true"
            animate={
              prefersReducedMotion
                ? {}
                : { y: [0, 5, 0] }
            }
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="
              absolute -bottom-[10%] right-[-3%]
              h-[18%] w-[62%]
              rounded-br-[28px] rounded-bl-[28px]
              bg-[#A5CE39]
            "
          />

          {/* Main image */}
          <div
            className="
              relative z-10
              aspect-[1.48/1]
              w-full overflow-hidden
              rounded-[30px]
              bg-[#E7EEE9]
              shadow-sm
            "
          >
            <img
              src={HERO_BG_SRC}
              alt="Summit Lab Training and Consultancy"
              fetchPriority="high"
              className="
                h-full w-full
                object-cover object-center
              "
            />
          </div>
        </motion.div>
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-12 w-full translate-y-3 sm:h-20 md:h-32 lg:h-40"
      >
        <path
          d="M0 0C360 220 1080 220 1440 0V260H0Z"
          fill="#F7F8F6"
        />
      </svg>
    </section>
  );
}
