
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/shared/components/ui/card";

export function CapabilityCard({
  icon: Icon,
  title,
  description,
  to,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  to?: string;
}) {
  return (
    <Card className="group relative h-full overflow-hidden rounded-none border-0 border-r border-[#DDE2DD] bg-transparent shadow-none last:border-r-0 transition-colors duration-300 hover:bg-white/70 motion-reduce:transition-none">
      <CardContent className="flex h-full flex-col p-6 sm:p-8 lg:p-9">

        {/* Top accent */}
        <div className="absolute left-0 top-0 h-px w-0 bg-[#168447] transition-all duration-300 group-hover:w-full motion-reduce:transition-none" />

        {/* Icon */}
        <div className="flex size-12 items-center justify-center border border-[#168447]/25 text-[#168447] transition-colors duration-300 group-hover:bg-[#168447] group-hover:text-white motion-reduce:transition-none">
          <Icon aria-hidden="true" className="size-5" />
        </div>

        {/* Content */}
        <div className="mt-7 flex flex-1 flex-col">
          <h3 className="font-sans text-lg font-semibold uppercase leading-snug tracking-[-0.02em] text-[#292D2B] sm:text-xl">
            {title}
          </h3>

          <p className="mt-4 text-sm leading-7 text-[#626B65]">
            {description}
          </p>
        </div>

        {/* Decorative indicator */}
        <div className="mt-7 flex items-center justify-between border-t border-[#DDE2DD] pt-5">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#168447]">
            {to ? (
              <Link
                to={to}
                className="inline-flex items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168447]"
              >
                Explore {title}
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            ) : (
              "Summit Lab"
            )}
          </span>
          {!to && (
            <ArrowUpRight
              aria-hidden="true"
              className="size-5 text-[#168447] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          )}
        </div>

      </CardContent>
    </Card>
  );
}
