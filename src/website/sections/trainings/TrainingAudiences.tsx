import TrainingAudienceCard from "../../components/trainings/TrainingAudienceCard";

const audiences = [
  {
    title: "Employees",
    description:
      "Strengthening technical competence, workplace communication, service delivery and day-to-day effectiveness.",
  },
  {
    title: "Supervisors and Managers",
    description:
      "Developing leadership, team coordination, staff management and decision-making capabilities.",
  },
  {
    title: "Executives",
    description:
      "Supporting strategic leadership, organisational direction and management effectiveness.",
  },
  {
    title: "Individuals",
    description:
      "Providing opportunities to develop language, technical and professional skills.",
  },
];

export default function TrainingAudiences() {
  return (
    <section
      id="training-audiences"
      className="bg-[#EAF8ED] py-9 text-[#082F2A] sm:py-11 lg:py-12"
    >
      <div className="mx-auto grid max-w-7xl items-start gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14 lg:px-12">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#064B3B]">
            Who We Serve
          </p>
          <h2 className="section-title mt-3 max-w-xl font-serif text-[#064B3B]">
            Training for Every Stage of Professional Growth
          </h2>
          <p className="mt-3 max-w-xl text-xs leading-[1.5] text-[#082F2A] sm:text-sm">
            Our programmes support individuals and organisations at different
            levels of responsibility, helping them strengthen their
            capabilities and achieve their professional objectives.
          </p>

          <div className="mt-5 grid gap-y-3.5">
            {audiences.map((audience) => (
              <TrainingAudienceCard key={audience.title} {...audience} />
            ))}
          </div>
        </div>

        <img
          src="/training-workshop.jpg"
          alt="Professionals taking part in a training workshop"
          className="aspect-[1.1/1] w-full rounded-md object-cover"
          loading="lazy"
        />
      </div>
    </section>
  );
}
