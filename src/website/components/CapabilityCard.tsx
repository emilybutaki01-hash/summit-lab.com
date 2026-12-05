
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";

export function CapabilityCard({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <Card className="group relative h-full overflow-hidden rounded-none border border-[#E5EAE6] bg-white shadow-none transition-all duration-300 hover:-translate-y-1 hover:border-[#168447]/40 hover:shadow-lg hover:shadow-[#1D2220]/5">
      <CardContent className="flex h-full flex-col p-7 sm:p-8">

        {/* Top accent */}
        <div className="absolute left-0 top-0 h-1 w-0 bg-[#A5CE39] transition-all duration-300 group-hover:w-full" />

        {/* Icon */}
        <div className="flex size-14 items-center justify-center bg-[#168447]/10 text-[#168447] transition-colors duration-300 group-hover:bg-[#168447] group-hover:text-white">
          <Icon aria-hidden="true" className="size-6" />
        </div>

        {/* Content */}
        <div className="mt-7 flex flex-1 flex-col">
          <h3 className="text-xl font-bold leading-snug text-[#292D2B]">
            {title}
          </h3>

          <p className="mt-4 text-sm leading-7 text-[#626B65]">
            {description}
          </p>
        </div>

        {/* Decorative indicator */}
        <div className="mt-7 flex items-center justify-between border-t border-[#E5EAE6] pt-5">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#168447]">
            Summit Lab
          </span>

          <ArrowUpRight
            aria-hidden="true"
            className="size-5 text-[#168447] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
          />
        </div>

      </CardContent>
    </Card>
  );
}
