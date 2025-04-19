import { REQUEST_DEMO_URL } from 'src/Core/constants';
import StripeProductEnum from 'src/backend/shared/constants/StripeProductEnum';

const pricingOptions = [
  {
    title: 'Community',
    pricing: '$0 / month',
    subtitle: 'Ideal for anyone who wants to collaboratively collect data',
    productId: StripeProductEnum.UNSPECIFIED,
    features: [
      {
        text: 'Record audio and translate sentences',
      },
      {
        text: 'Verify team-collected data',
      },
      {
        text: 'Export and share datasets',
      },
      {
        text: 'Contribute to public datasets',
      },
    ],
    button: {
      label: 'Get started',
      onClick: (): void => {
        window.location.hash = '';
        window.location.href = '#/login';
      },
    },
    isPrimary: false,
  },
  {
    title: 'Professional',
    pricing: '$45 / month',
    subtitle: 'For teams and individuals scaling their data collection pipelines',
    productId: StripeProductEnum.PRO,
    features: [
      {
        text: 'Up to 100GB of audio and image data',
      },
      {
        text: 'Up to 5 projects',
      },
      {
        text: 'Up to 10 members per project',
      },
      {
        text: 'Access to beta features',
      },
    ],
    button: {
      label: 'Get started',
      onClick: (): void => {
        window.location.hash = '';
        window.location.href = '#/login';
      },
    },
    isPrimary: true,
  },
  {
    title: 'Organization',
    pricing: "Let's talk",
    subtitle: 'Best suited for well-established, recurring, and high-volume AI projects',
    productId: StripeProductEnum.ORGANIZATION,
    features: [
      {
        text: 'All features included',
      },
      {
        text: 'Unlimited projects',
      },
      {
        text: 'Unlimited members',
      },
      {
        text: 'Direct support from our tech team',
      },
    ],
    button: {
      label: 'Request demo',
      onClick: (): void => {
        window.location.href = REQUEST_DEMO_URL;
      },
    },
    isPrimary: true,
  },
];

export default pricingOptions;
