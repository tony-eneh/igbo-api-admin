import { Box, Text, VStack } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import CardOptionsMenu from 'src/shared/primitives/Card/CardOptionsMenu';

const Card = ({ text, href, children }: { text?: string; href?: string; children?: any }): ReactElement => (
  <VStack
    minHeight={{ base: 52, md: '72' }}
    width={{ base: 'full', md: 'lg', lg: 'xl' }}
    display="flex"
    flexDirection="column"
    justifyContent="center"
    alignItems="center"
    gap={6}
    position="relative"
  >
    <CardOptionsMenu href={href} />
    <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" width="full">
      {text ? (
        <Text fontSize="xl" textAlign="center" fontFamily="Silka" color="gray.700" overflowWrap="anywhere">
          {text}
        </Text>
      ) : null}
      {React.Children.map(children, (child) => React.cloneElement(child))}
    </Box>
  </VStack>
);

export default Card;
