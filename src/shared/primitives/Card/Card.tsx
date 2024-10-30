import { Box, Text, VStack } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import CardOptionsMenu from 'src/shared/primitives/Card/CardOptionsMenu';

const Card = ({ text, href, children }: { text?: string; href?: string; children?: any }): ReactElement => (
  <VStack
    minHeight="72"
    width={['full', 'lg']}
    my="8"
    display="flex"
    flexDirection="column"
    justifyContent="space-between"
    alignItems="center"
    p="6"
    className="space-y-6"
    position="relative"
  >
    <CardOptionsMenu href={href} />
    {text ? (
      <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" flex={8}>
        <Text fontSize="xl" textAlign="center" fontFamily="Silka" color="gray.700" overflowWrap="anywhere">
          {text}
        </Text>
        {React.Children.map(children, (child) => React.cloneElement(child))}
      </Box>
    ) : null}
  </VStack>
);

export default Card;
