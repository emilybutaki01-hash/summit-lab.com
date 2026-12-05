const processSteps = [
  {
    title: "Needs Discussion",
    description:
      "Understand the organisation's training requirements and intended outcomes.",
  },
  {
    title: "Programme Design",
    description:
      "Identify relevant topics, participants and an appropriate learning approach.",
  },
  {
    title: "Training Delivery",
    description:
      "Facilitate structured, interactive and relevant learning sessions.",
  },
  {
    title: "Learning Application",
    description:
      "Encourage participants to translate what they learn into their work.",
  },
];

export default function TrainingEngagementProcess() {
  return (
    <section className="bg-[#EAF8ED] py-8 text-[#082F2A] sm:py-10">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2fr)] lg:gap-8 lg:px-12">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#064B3B]">
            Our Process
          </p>
          <h2 className="section-title mt-3 font-serif text-[#064B3B]">
            From Training Needs to Practical Development.
          </h2>
        </div>

        <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-0">
          {processSteps.map((step) => (
            <article
              key={step.title}
              className="lg:border-l lg:border-[#A5CCB6] lg:pl-4 lg:pr-3"
            >
              <h3 className="font-serif text-base font-semibold leading-tight text-[#064B3B] sm:text-lg">
                {step.title}
              </h3>
              <p className="mt-2 text-xs leading-[1.45] text-[#082F2A] sm:text-sm">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
