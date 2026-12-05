export function BlogLoadingSkeleton({ showMosaic = true }: { showMosaic?: boolean }) {
  return (
    <div role="status" aria-label="Loading articles" className="animate-pulse">
      {showMosaic && (
        <div className="grid gap-[10px] lg:h-[590px] lg:grid-cols-[2fr_1fr] lg:grid-rows-2">
          <div className="h-[320px] bg-[#E8ECE9] sm:h-[380px] lg:row-span-2 lg:h-auto" />
          <div className="h-[280px] bg-[#E8ECE9] sm:h-[340px] lg:h-auto" />
          <div className="h-[280px] bg-[#E8ECE9] sm:h-[340px] lg:h-auto" />
        </div>
      )}
      <div className={showMosaic ? "mt-12 divide-y divide-[#E5E5E5]" : "divide-y divide-[#E5E5E5]"}>
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="grid gap-5 py-9 sm:grid-cols-[minmax(0,227px)_minmax(0,1fr)] sm:gap-8"
          >
            <div className="aspect-[4/3] w-full rounded-[24px] bg-[#E8ECE9] sm:aspect-[227/170]" />
            <div className="flex min-h-[170px] flex-col gap-4 py-1">
              <div className="h-4 w-28 bg-[#E8ECE9]" />
              <div className="h-7 w-4/5 bg-[#E8ECE9]" />
              <div className="h-5 w-full bg-[#E8ECE9]" />
              <div className="mt-auto h-4 w-2/3 bg-[#E8ECE9]" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Loading articles…</span>
    </div>
  );
}
