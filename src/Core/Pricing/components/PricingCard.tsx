import { Badge, Button, HStack, Heading, Text, VStack, chakra } from '@chakra-ui/react';
import moment from 'moment';
import React, { ReactElement } from 'react';
import { LuCheckCircle2 } from 'react-icons/lu';
import StripeProductEnum from 'src/backend/shared/constants/StripeProductEnum';
import useBillingAccount from 'src/hooks/useBillingAccount';
import { createCheckoutSession, createPortalSession } from 'src/shared/UserAPI';

const PricingCardButton = ({
  isPrimary,
  onClick,
  isActive,
  buttonLabel,
}: {
  isPrimary: boolean;
  onClick?: () => void;
  isActive: boolean;
  buttonLabel: string;
}) => (
  <Button
    width="full"
    variant={isPrimary ? 'primary' : ''}
    {...(onClick ? { onClick } : {})}
    isDisabled={isActive}
    disabled={isActive}
    pointerEvents={isActive ? 'none' : 'auto'}
    type="submit"
  >
    {isActive ? 'Current plan' : buttonLabel}
  </Button>
);

const PricingCard = ({
  title,
  pricing,
  subtitle,
  features,
  buttonLabel,
  isPrimary = true,
  onClick,
  isActive,
  productId,
  connectBilling,
}: {
  title: string;
  pricing: string;
  subtitle: string;
  features: { text: string }[];
  buttonLabel: string;
  isPrimary: boolean;
  onClick: () => void;
  isActive: boolean;
  productId: StripeProductEnum;
  connectBilling: boolean;
}): ReactElement => {
  const billingAccount = useBillingAccount();

  return (
    <VStack borderRadius="lg" py={12} px={6} borderWidth="1px" borderColor="gray.300" gap={4} alignItems="start">
      <VStack alignItems="start" gap={2} width="full">
        <HStack width="full" justifyContent="space-between">
          <Heading fontSize="2xl" fontWeight="normal">
            {title}
          </Heading>
          {isActive ? (
            <HStack gap={2}>
              {billingAccount.cancelAtPeriodEnd ? (
                <Badge>Cancels {moment.unix(billingAccount.currentPeriodEnd).format('MMM D')}</Badge>
              ) : null}
              <Badge colorScheme="green">Active</Badge>
            </HStack>
          ) : null}
        </HStack>
        <Text fontSize="3xl" fontWeight="medium">
          {pricing}
        </Text>
        <Text fontSize="xl" textAlign="left">
          {subtitle}
        </Text>
      </VStack>
      <VStack alignItems="start" gap={2}>
        {features.map(({ text }) => (
          <Text textAlign="left">
            <chakra.span mr={2}>
              <LuCheckCircle2 style={{ display: 'inline' }} color="var(--chakra-colors-green-300)" />
            </chakra.span>
            {text}
          </Text>
        ))}
      </VStack>
      <PricingCardButton
        isPrimary={isPrimary}
        onClick={() =>
          productId === StripeProductEnum.ORGANIZATION
            ? onClick()
            : productId === StripeProductEnum.PRO && !isActive
            ? createCheckoutSession(productId)
            : connectBilling
            ? createPortalSession()
            : onClick()
        }
        isActive={isActive}
        buttonLabel={
          productId === StripeProductEnum.ORGANIZATION
            ? buttonLabel
            : connectBilling
            ? 'Manage plan'
            : !connectBilling && productId === StripeProductEnum.UNSPECIFIED
            ? 'Current plan'
            : buttonLabel
        }
      />
    </VStack>
  );
};

export default PricingCard;
