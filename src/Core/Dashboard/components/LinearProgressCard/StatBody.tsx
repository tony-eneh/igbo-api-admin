import { Box, Divider, HStack, Text, Tooltip } from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { LuInfo } from 'react-icons/lu';
import numberWithCommas from 'src/utils/numberWithCommas';

const StatBody = ({
  totalCount,
  description,
  heading,
  leftIcon = null,
}: {
  totalCount: number | number;
  description: string;
  heading: string;
  leftIcon?: ReactElement;
}): ReactElement => (
  <>
    <HStack width="full" justifyContent="space-between" alignItems="center">
      <HStack alignItems="center" gap={2} width="full">
        <Tooltip label={description}>
          <Box>{leftIcon || <LuInfo color="gray.500" />}</Box>
        </Tooltip>
        <Text className="text-gray-800" fontFamily="Silka">
          {heading}
        </Text>
      </HStack>
      <Text>{typeof totalCount === 'number' ? numberWithCommas(totalCount ?? 0) : totalCount}</Text>
    </HStack>
    <Box>
      <Divider backgroundColor="gray.100" />
    </Box>
  </>
);

export default StatBody;
