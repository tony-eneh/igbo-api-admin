import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Box,
  Text,
  Tooltip,
  chakra,
} from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { LuCheck, LuX } from 'react-icons/lu';
import type StatusType from './StatusType';

const UploadStatus = ({ statuses, index }: { statuses: StatusType[]; index: number }): ReactElement => {
  const { successCount, failureCount } = statuses.reduce(
    (finalStatus, { success }) => {
      if (success) {
        finalStatus.successCount += 1;
      } else {
        finalStatus.failureCount += 1;
      }
      return finalStatus;
    },
    { successCount: 0, failureCount: 0 },
  );
  return (
    <Box>
      <Accordion allowMultiple className="w-full my-6">
        <AccordionItem>
          <Tooltip label="Result statues statuses from the bulk upload.">
            <AccordionButton>
              <Box className="w-full flex flex-row items-center">
                <Text fontWeight="bold">{`Batch chunk #${index + 1} Details`}</Text>
                <AccordionIcon />
              </Box>
            </AccordionButton>
          </Tooltip>
          <AccordionPanel>
            <Text color="green" fontWeight="bold">
              <chakra.span mr={3}>
                <LuCheck color="green" className="inline" />
              </chakra.span>
              {`${successCount} Succeeded`}
            </Text>
            <Text color="red" fontWeight="bold">
              <chakra.span mr={3}>
                <LuX color="red" className="inline" />
              </chakra.span>
              {`${failureCount} Failed`}
            </Text>
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
    </Box>
  );
};

export default UploadStatus;
