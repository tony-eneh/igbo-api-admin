import { OnboardingConfig } from 'src/App/managers/components/OnboardingModal/configs/ConfigInterface';

const ManagerOnboardingConfig: OnboardingConfig[] = [
  {
    title: 'Welcome to Sabbi',
    description: 'Introducing an all-in-one African language data platform.',
    image: 'https://nkowaokwu.s3.us-west-1.amazonaws.com/assets/images/igboAPIEditorPlatform/onboarding/admin.png',
  },
  {
    title: 'Oversee contributions',
    description: 'As a manager, you have the ability to oversee all project data and activity.',
    image: 'https://nkowaokwu.s3.us-west-1.amazonaws.com/assets/images/igboAPIEditorPlatform/onboarding/oversee.png',
  },
  {
    title: 'Edit project data',
    description: 'Edit individual rows of project data to ensure data quality.',
    image: 'https://nkowaokwu.s3.us-west-1.amazonaws.com/assets/images/igboAPIEditorPlatform/onboarding/edit.png',
  },
  {
    title: 'Review data',
    description: "Each contributor's work can be approved and denied at the top level.",
    image: 'https://nkowaokwu.s3.us-west-1.amazonaws.com/assets/images/igboAPIEditorPlatform/onboarding/review.png',
  },
];

export default ManagerOnboardingConfig;
