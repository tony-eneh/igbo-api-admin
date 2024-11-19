import { OnboardingConfig } from 'src/App/managers/components/OnboardingModal/configs/ConfigInterface';

const AdminOnboardingConfig: OnboardingConfig[] = [
  {
    title: 'Welcome to Sabbi',
    description: 'Introducing an all-in-one African language data platform.',
    image: 'https://nkowaokwu.s3.us-west-1.amazonaws.com/assets/images/igboAPIEditorPlatform/onboarding/admin.png',
  },
  {
    title: 'Import your project data',
    description: 'Get your team started on annotation and collaboration by importing your data.',
    image: 'https://nkowaokwu.s3.us-west-1.amazonaws.com/assets/images/igboAPIEditorPlatform/onboarding/import.png',
  },
  {
    title: 'Invite team members',
    description: 'Invite team members and assign them specific roles to contribute to your dataset.',
    image: 'https://nkowaokwu.s3.us-west-1.amazonaws.com/assets/images/igboAPIEditorPlatform/onboarding/invite.png',
  },
  {
    title: 'Export your data',
    description:
      // eslint-disable-next-line max-len
      'Once your team is done building your dataset, you can export your data as a parquet file to be used for training models.',
    image: 'https://nkowaokwu.s3.us-west-1.amazonaws.com/assets/images/igboAPIEditorPlatform/onboarding/export.png',
  },
];

export default AdminOnboardingConfig;
