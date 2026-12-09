import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { sectors, type PartnerOrganization } from "@/website/data/clients";

const clients = sectors.flatMap((sector) =>
  sector.organizations.map((organization) => ({
    organization,
    sectorTitle: sector.title,
  })),
);

function PartnerOrganizationItem({
  organization,
  sectorTitle,
  selected,
  onSelect,
}: {
  organization: PartnerOrganization;
  sectorTitle: string;
  selected: boolean;
  onSelect: (organization: PartnerOrganization, sectorTitle: string, trigger: HTMLButtonElement) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={selected}
      onClick={(event) => onSelect(organization, sectorTitle, event.currentTarget)}
      className={`group flex h-[228px] w-full flex-col items-center justify-center border border-[#DDE2DD] bg-white p-5 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#78A895] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087653] focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none ${
        selected ? "border-[#087653] ring-1 ring-[#087653]/30" : ""
      }`}
    >
      {organization.logo && !imageFailed ? (
        <img
          src={organization.logo}
          alt=""
          onError={() => setImageFailed(true)}
          className="h-32 w-full object-contain transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex h-32 w-full items-center justify-center bg-[#E8F8EC] font-serif text-5xl font-semibold text-[#064B3B]"
        >
          {organization.name.charAt(0)}
        </span>
      )}
      <span className="mt-3 min-w-0">
        <span className="block text-sm font-semibold leading-5 text-[#064B3B] sm:text-base">
          {organization.name}
        </span>
        <span className="mt-1 inline-flex items-center gap-2 text-xs font-medium text-[#168447]">
          View client
          <span
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
          >
            →
          </span>
        </span>
      </span>
    </button>
  );
}

function OrganizationDialog({
  organization,
  sectorTitle,
  scrollPosition,
  trigger,
  onClose,
}: {
  organization: PartnerOrganization;
  sectorTitle: string;
  scrollPosition: number;
  trigger: HTMLButtonElement | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    const body = document.body;
    const previousStyles = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
    };
    body.style.position = "fixed";
    body.style.top = `-${scrollPosition}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      );
      const firstElement = focusableElements.item(0);
      const lastElement = focusableElements.item(focusableElements.length - 1);

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement?.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      body.style.overflow = previousStyles.overflow;
      body.style.position = previousStyles.position;
      body.style.top = previousStyles.top;
      body.style.left = previousStyles.left;
      body.style.right = previousStyles.right;
      body.style.width = previousStyles.width;
      window.removeEventListener("keydown", handleKeyDown);
      window.scrollTo(0, scrollPosition);
      trigger?.focus({ preventScroll: true });
      window.scrollTo(0, scrollPosition);
    };
  }, [onClose, scrollPosition, trigger]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0C2118]/55 p-4 backdrop-blur-[2px] sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.32, ease: "easeOut" }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="partner-dialog-title"
        tabIndex={-1}
        className="relative max-h-[85dvh] w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain border border-white/70 bg-white shadow-2xl shadow-[#183B2B]/25 sm:w-[min(74vw,60rem)]"
        initial={{ opacity: 0, y: 12, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.99 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.36, ease: "easeOut" }}
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close organisation details"
          className="absolute right-4 top-4 z-10 flex size-10 items-center justify-center rounded-full border border-[#DDE8DD] bg-white text-[#064B3B] transition-colors duration-300 hover:bg-[#E8F8EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087653] motion-reduce:transition-none sm:right-6 sm:top-6"
        >
          <X aria-hidden="true" className="size-5" />
        </button>

        <div className="grid gap-6 p-6 sm:grid-cols-[minmax(150px,0.65fr)_minmax(0,1.35fr)] sm:gap-9 sm:p-10 lg:p-12">
          <div className="flex min-h-36 items-center justify-center bg-[#F7F8F6] p-6 sm:min-h-52">
            {organization.logo ? (
              <img
                src={organization.logo}
                alt={`${organization.name} logo`}
                className="max-h-36 w-full object-contain sm:max-h-48"
              />
            ) : (
              <span className="font-serif text-5xl font-semibold text-[#064B3B]">
                {organization.name.charAt(0)}
              </span>
            )}
          </div>

          <div className="self-center pr-1 sm:pr-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#168447]">
              Organisation
            </p>
            <h2
              id="partner-dialog-title"
              className="mt-3 font-serif text-2xl font-semibold leading-tight text-[#064B3B] sm:text-3xl"
            >
              {organization.name}
            </h2>
            <p className="mt-4 inline-flex rounded-full bg-[#E8F8EC] px-3 py-1.5 text-xs font-semibold text-[#064B3B]">
              {sectorTitle}
            </p>
            <p className="mt-6 text-sm leading-7 text-[#52665A] sm:text-base sm:leading-8">
              Summit Lab&apos;s client portfolio reflects engagement with organisations
              operating in different professional and economic environments. We value the
              relationships we have established with organisations across different sectors.
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function PartnerShowcase() {
  const [selectedOrganization, setSelectedOrganization] = useState<{
    organization: PartnerOrganization;
    sectorTitle: string;
  } | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const scrollPositionRef = useRef(0);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [isLogoAreaHovered, setIsLogoAreaHovered] = useState(false);

  const closeDialog = useCallback(() => setSelectedOrganization(null), []);

  const openDialog = (
    organization: PartnerOrganization,
    sectorTitle: string,
    trigger: HTMLButtonElement,
  ) => {
    triggerRef.current = trigger;
    scrollPositionRef.current = window.scrollY;
    setSelectedOrganization({ organization, sectorTitle });
  };

  return (
    <>
      <div
        role="region"
        aria-label="Client organisations"
        aria-roledescription="carousel"
        className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden px-4 sm:px-6"
        onPointerEnter={() => setIsLogoAreaHovered(true)}
        onPointerLeave={() => setIsLogoAreaHovered(false)}
      >
        <div
          className="client-marquee-track flex w-max motion-reduce:transform-none"
          style={{
            animationPlayState:
              isLogoAreaHovered || selectedOrganization ? "paused" : "running",
          }}
        >
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-label={copy === 0 ? "All Summit Lab clients" : undefined}
              aria-hidden={copy === 1}
              className="flex shrink-0 gap-4 pr-4 py-5"
            >
              {clients.map(({ organization, sectorTitle }) => (
                <li
                  key={`${copy}-${organization.name}`}
                  className="w-[min(72vw,340px)] shrink-0"
                >
                  <PartnerOrganizationItem
                    organization={organization}
                    sectorTitle={sectorTitle}
                    selected={selectedOrganization?.organization.name === organization.name}
                    onSelect={openDialog}
                  />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedOrganization && (
          <OrganizationDialog
            key={selectedOrganization.organization.name}
            organization={selectedOrganization.organization}
            sectorTitle={selectedOrganization.sectorTitle}
            scrollPosition={scrollPositionRef.current}
            trigger={triggerRef.current}
            onClose={closeDialog}
          />
        )}
      </AnimatePresence>
    </>
  );
}
