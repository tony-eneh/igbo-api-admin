import {
  Badge,
  Box,
  Heading,
  Table,
  TableContainer,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  useToast,
  VStack,
} from '@chakra-ui/react';
import moment from 'moment';
import React, { ReactElement, useEffect, useState } from 'react';
import { BillingHistory } from 'src/backend/controllers/utils/interfaces';
import StripeProductEnum from 'src/backend/shared/constants/StripeProductEnum';
import PricingCard from 'src/Core/Pricing/components/PricingCard';
import pricingOptions from 'src/Core/Pricing/pricingOptions';
import useBillingAccount from 'src/hooks/useBillingAccount';
import { Spinner } from 'src/shared/primitives';
import { getUserBillingHistory } from 'src/shared/UserAPI';

const Billing = (): ReactElement => {
  const [isLoading, setIsLoading] = useState(true);
  const [billingHistory, setBillingHistory] = useState<BillingHistory[] | null>(null);
  const toast = useToast();
  const billingAccount = useBillingAccount();

  useEffect(() => {
    (async () => {
      try {
        const userBillingAccount = await getUserBillingHistory();
        setBillingHistory(userBillingAccount);
      } catch (err) {
        toast({
          title: 'An error has occurred.',
          description: 'Unable to fetch billing history.',
          status: 'error',
          duration: 4000,
          isClosable: true,
        });
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);
  return (
    <VStack alignItems="start" gap={4}>
      <Heading fontSize="2xl">Account plans</Heading>
      <Box
        className="grid md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"
        flexDirection={{ base: 'column', md: 'row' }}
        gap={4}
        width="full"
      >
        {pricingOptions.map(({ title, pricing, subtitle, features, button, productId, isPrimary }) => (
          <PricingCard
            title={title}
            pricing={pricing}
            subtitle={subtitle}
            features={features}
            buttonLabel={button.label}
            isPrimary={isPrimary}
            onClick={button.onClick}
            isActive={
              (productId === billingAccount.productId && billingAccount.status === 'active') ||
              (billingAccount.productId === StripeProductEnum.UNSPECIFIED &&
                productId === StripeProductEnum.UNSPECIFIED)
            }
            productId={productId}
            connectBilling={billingAccount.status === 'active'}
          />
        ))}
      </Box>
      <Heading fontSize="2xl">Billing history</Heading>
      {isLoading ? (
        <Spinner />
      ) : billingHistory?.length ? (
        <TableContainer width="full">
          <Table variant="simple" width="full">
            <Thead>
              <Tr>
                <Th>Date</Th>
                <Th>Amount Paid</Th>
                <Th>Status</Th>
              </Tr>
            </Thead>
            <Tbody>
              {billingHistory.map(({ periodEnd, total, status }) => (
                <Tr>
                  <Td>{moment.unix(periodEnd).format('MMMM D, YYYY')}</Td>
                  <Td>${total / 100}</Td>
                  <Td>
                    <Badge>{status}</Badge>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </TableContainer>
      ) : (
        <Heading fontSize="2xl" color="gray.400" textAlign="center" pointerEvents="none">
          No billing history
        </Heading>
      )}
    </VStack>
  );
};

export default Billing;
