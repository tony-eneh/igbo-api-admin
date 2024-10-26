import React, { ReactElement } from 'react';
import { Flex, Heading, Text, VStack } from '@chakra-ui/react';
import PricingCard from 'src/Core/Pricing/components/PricingCard';
import Footer from 'src/Core/Home/components/Footer';
import NavBar from 'src/Core/Home/components/NavBar';
import JoinCommunity from 'src/Core/Home/components/JoinCommunity';
import pricingOptions from 'src/Core/Pricing/pricingOptions';

const Pricing = (): ReactElement => (
  <VStack width="full" gap={32}>
    <NavBar />
    <VStack className="w-10/12" gap={12}>
      <VStack gap={8} pt={32} mb={8} justifyContent="center">
        <Heading>Pricing</Heading>
        <Text>Find a flexible plan that scales with your team&apos;s needs.</Text>
      </VStack>
      <Flex flexDirection={{ base: 'column', md: 'row' }} gap={4}>
        {pricingOptions.map(({ title, pricing, subtitle, features, button, isPrimary }) => (
          <PricingCard
            title={title}
            pricing={pricing}
            subtitle={subtitle}
            features={features}
            buttonLabel={button.label}
            isPrimary={isPrimary}
            onClick={button.onClick}
          />
        ))}
      </Flex>
    </VStack>
    <JoinCommunity />
    <Footer />
  </VStack>
);

export default Pricing;
