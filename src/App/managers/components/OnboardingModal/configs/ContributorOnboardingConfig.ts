import { OnboardingConfig } from 'src/App/managers/components/OnboardingModal/configs/ConfigInterface';

const ContributorOnboardingConfig: OnboardingConfig[] = [
  {
    title: 'Welcome to Sabbi',
    description: 'Introducing an all-in-one African language data platform.',
    image: 'https://nkowaokwu.s3.us-west-1.amazonaws.com/assets/images/igboAPIEditorPlatform/onboarding/admin.png',
  },
  {
    title: 'Video demo',
    description: 'Watch this short video to learn how to get started on Sabbi.',
    image: 'https://www.youtube.com/embed/dTTspqpMRNQ?si=IKI943eqa2JgOHCy',
  },
  {
    title: 'Self-identify',
    description:
      'Visit your Profile to provide self-identifying information like the languages you speak and your gender.',
    image:
      'https://nkowaokwu.s3.us-west-1.amazonaws.com/assets/images/igboAPIEditorPlatform/onboarding/self-identify.png',
  },
  {
    title: 'Complete tasks',
    description: 'After self-identifying, you can complete assigned tasks that appear on your Dashboard.',
    image: 'https://nkowaokwu.s3.us-west-1.amazonaws.com/assets/images/igboAPIEditorPlatform/onboarding/tasks.png',
  },
  {
    title: 'Share sentences with managers',
    description:
      'Do you see a mistake or typo in a sentence? You can share sentences with managers to handle incorrect data.',
    image: 'https://nkowaokwu.s3.us-west-1.amazonaws.com/assets/images/igboAPIEditorPlatform/onboarding/share.png',
  },
];

export default ContributorOnboardingConfig;
