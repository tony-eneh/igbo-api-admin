import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Box,
  Text,
  Tooltip,
} from '@chakra-ui/react';
import pluralize from 'pluralize';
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
              <LuCheck color="green" className="mr-1 inline" />
              {`${successCount} Uploaded ${pluralize('sentence', successCount)}`}
            </Text>
            <Text color="red" fontWeight="bold">
              <LuX color="red" className="mr-1 inline" />
              {`${failureCount} Duplicated ${pluralize('sentence', failureCount)} not uploaded`}
            </Text>
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
    </Box>
  );
};

export default UploadStatus;
