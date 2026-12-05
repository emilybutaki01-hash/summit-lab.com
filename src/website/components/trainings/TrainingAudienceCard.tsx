interface TrainingAudienceCardProps {
  title: string;
  description: string;
}

export default function TrainingAudienceCard({
  title,
  description,
}: TrainingAudienceCardProps) {
  return (
    <article>
      <h3 className="text-sm font-semibold leading-5 text-[#082F2A]">{title}</h3>
      <p className="mt-1 text-xs leading-[1.45] text-[#082F2A] sm:text-sm">
        {description}
      </p>
    </article>
  );
}