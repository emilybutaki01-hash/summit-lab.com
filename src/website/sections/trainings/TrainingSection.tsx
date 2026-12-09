import TrainingAudiences from "./TrainingAudiences";
import TrainingHero from "./TrainingHero";
import TrainingInquiry from "./TrainingInquiry";

export default function TrainingSection() {
  return (
    <div id="home-trainings" className="scroll-mt-24">
      <TrainingAudiences />
      <TrainingHero />
      <TrainingInquiry />
    </div>
  );
}
