import TrainingHero from "../sections/trainings/TrainingHero";
import TrainingAudiences from "../sections/trainings/TrainingAudiences";
import TrainingEngagementProcess from "../sections/trainings/TrainingEngagementProcess";
import TrainingUpdates from "../sections/trainings/TrainingUpdates";
import TrainingInquiry from "../sections/trainings/TrainingInquiry";

export default function TrainingsPage() {
  return (
    <main className="min-h-screen bg-white">
      <TrainingHero />

      <TrainingAudiences />

      <TrainingEngagementProcess />

      <TrainingUpdates />

      <TrainingInquiry />
    </main>
  );
}