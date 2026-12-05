import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { sectors, type PartnerOrganization } from "@/website/data/clients";

type SectorId = (typeof sectors)[number]["id"];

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
    <li>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={selected}
        onClick={(event) => onSelect(organization, sectorTitle, event.currentTarget)}
        className={`group flex min-h-[124px] w-full items-center gap-4 rounded-xl border bg-white px-4 py-4 text-left transition-colors duration-300 hover:border-[#78A895] hover:bg-[#F7FAF7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087653] focus-visible:ring-offset-2 motion-reduce:transition-none sm:min-h-[136px] sm:px-5 ${
          selected ? "border-[#087653] ring-1 ring-[#087653]/30" : "border-[#E2EEE7]"
        }`}
      >
        {organization.logo && !imageFailed ? (
          <img
            src={organization.logo}
            alt=""
            onError={() => setImageFailed(true)}
            className="size-[72px] shrink-0 object-contain transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none sm:size-20"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-[72px] shrink-0 items-center justify-center rounded-lg bg-[#E8F8EC] font-serif text-2xl font-semibold text-[#064B3B] sm:size-20"
          >
            {organization.name.charAt(0)}
          </span>
        )}
        <span className="min-w-0">
          <span className="block text-sm font-semibold leading-5 text-[#064B3B] sm:text-base">
            {organization.name}
          </span>
          <span className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-[#168447]">
            View organisation
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none">
              →
            </span>
          </span>
        </span>
      </button>
    </li>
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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0C2118]/40 p-4 backdrop-blur-[2px] sm:p-6"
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
        className="relative max-h-[85dvh] w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-2xl border border-white/70 bg-white shadow-2xl shadow-[#183B2B]/25 sm:w-[min(74vw,60rem)]"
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
          <div className="flex min-h-36 items-center justify-center rounded-xl bg-[#F7FAF7] p-6 sm:min-h-52">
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
  const [activeSectorId, setActiveSectorId] = useState<SectorId>(sectors[0].id);
  const [selectedOrganization, setSelectedOrganization] = useState<{
    organization: PartnerOrganization;
    sectorTitle: string;
  } | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const scrollPositionRef = useRef(0);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const activeIndex = sectors.findIndex((sector) => sector.id === activeSectorId);
  const activeSector = sectors[activeIndex] ?? sectors[0];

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

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % sectors.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + sectors.length) % sectors.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = sectors.length - 1;
    else return;

    event.preventDefault();
    setActiveSectorId(sectors[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <>
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div
          role="tablist"
          aria-label="Select a client sector"
          aria-orientation="horizontal"
          className="grid grid-cols-2 gap-1.5 sm:gap-2 md:grid-cols-4"
        >
          {sectors.map((sector, index) => {
            const isSelected = sector.id === activeSector.id;

            return (
              <button
                key={sector.id}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                id={`partner-tab-${sector.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="partner-sector-panel"
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveSectorId(sector.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`flex min-h-[58px] items-center rounded-t-xl px-3 py-3 text-left text-[11px] font-semibold leading-tight transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087653] focus-visible:ring-offset-2 motion-reduce:transition-none sm:px-4 sm:text-xs ${
                  isSelected
                    ? "bg-[#087653] text-white"
                    : "bg-[#E8F8EC] text-[#064B3B] hover:bg-[#D9F0E2]"
                }`}
              >
                <span>
                  {sector.tabLabel}
                  <span className="ml-1.5 whitespace-nowrap opacity-75">
                    ({sector.organizations.length})
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div
          id="partner-sector-panel"
          role="tabpanel"
          aria-labelledby={`partner-tab-${activeSector.id}`}
          tabIndex={0}
          className="rounded-b-2xl rounded-tr-2xl border border-[#E2EEE7] bg-white p-3 shadow-[0_3px_14px_rgba(6,75,59,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087653] sm:p-4"
        >
          <div className="grid min-h-[300px] items-center gap-5 sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] sm:gap-7">
            <img
              src="/infrastructure-transport.jpg"
              alt="Elevated road crossing a green landscape toward a city skyline"
              className="h-40 w-full rounded-xl object-cover sm:aspect-[1.5/1] sm:h-auto"
            />

            <motion.div
              key={activeSector.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.42,
                ease: "easeOut",
              }}
              className="min-w-0 px-2 py-3 sm:px-3"
            >
              <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.12em] text-[#064B3B] sm:text-xs">
                {activeSector.title}
              </p>
              <ul
                aria-label={`${activeSector.title} organisations`}
                className={`grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 ${
                  activeSector.organizations.length === 2 ? "sm:mx-auto sm:max-w-[520px]" : ""
                }`}
              >
                {activeSector.organizations.map((organization) => (
                  <PartnerOrganizationItem
                    key={organization.name}
                    organization={organization}
                    sectorTitle={activeSector.title}
                    selected={selectedOrganization?.organization.name === organization.name}
                    onSelect={openDialog}
                  />
                ))}
              </ul>
            </motion.div>
          </div>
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
