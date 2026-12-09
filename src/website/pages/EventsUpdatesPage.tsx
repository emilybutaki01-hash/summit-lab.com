import TrainingUpdatesSection from "@/website/sections/TrainingUpdatesSection";
import ConsultancyUpdatesSection from "@/website/sections/ConsultancyUpdatesSection";

export default function EventsUpdatesPage() {
  return (
    <main className="min-h-screen bg-[#F3F7F3]">
      <section className="bg-[#004B37] px-5 py-14 text-white sm:px-8 sm:py-18 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A5CE39]">Events &amp; Updates</p>
          <h1 className="mt-3 text-4xl font-medium tracking-[-0.035em] sm:text-5xl">Training and Consultancy Updates</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">Discover the latest published training programmes and consultancy services from Summit Lab.</p>
        </div>
      </section>
      <TrainingUpdatesSection />
      <ConsultancyUpdatesSection />
    </main>
  );
}
