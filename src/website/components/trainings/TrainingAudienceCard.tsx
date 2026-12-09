interface TrainingAudienceCardProps {
  title: string;
  description: string;
}

export default function TrainingAudienceCard({
  title,
  description,
}: TrainingAudienceCardProps) {
  return (
    <article className="border-t border-[#D5DFD7] py-3">
      <h3 className="type-training-audience-card-title text-[14px] font-semibold leading-5 text-[#004B37]">
        {title}
      </h3>
      <p className="type-training-audience-copy mt-1 text-sm leading-[1.55] text-[#405A4E]">
        {description}
      </p>
    </article>
  );
}