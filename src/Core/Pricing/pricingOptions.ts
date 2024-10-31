import { REQUEST_DEMO_URL } from 'src/Core/constants';
import StripeProductEnum from 'src/backend/shared/constants/StripeProductEnum';

const pricingOptions = [
  {
    title: 'Free',
    pricing: '$0 / month',
    subtitle: 'Collect open data',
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
        window.location.href = '#/login';
      },
    },
    isPrimary: false,
  },
  {
    title: 'Pro',
    pricing: '$60 / month',
    subtitle: 'Perfect for AI and research teams',
    productId: StripeProductEnum.PRO,
    features: [
      {
        text: '100GB of hosted audio and image data',
      },
      {
        text: '5 projects',
      },
      {
        text: '10 members per project',
      },
      {
        text: 'Access to beta features',
      },
    ],
    button: {
      label: 'Get started',
      onClick: (): void => {
        window.location.href = '#/login';
      },
    },
    isPrimary: true,
  },
  {
    title: 'Organization',
    pricing: "Let's talk",
    subtitle: 'Unlimited access to the platform',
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
