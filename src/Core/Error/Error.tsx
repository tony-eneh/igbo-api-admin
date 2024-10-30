import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Box,
  Button,
  HStack,
  Link,
  Text,
} from '@chakra-ui/react';
import React, { ReactElement } from 'react';
import { Title } from 'react-admin';
import { LuFileWarning, LuRepeat } from 'react-icons/lu';
import { SOFTWARE_ENGINEERS_SLACK_CHANNEL } from '../constants';

const Error = ({ errorInfo }: { errorInfo: any }): ReactElement => (
  <Box className="flex flex-col justify-center items-center text-center pt-6 lg:py-12 lg:px-6">
    <Box className="w-11/12 lg:w-8/12">
      <Title title="An Error Occurred" />
      <HStack width="full" justifyContent="center">
        <LuFileWarning size="36px" color="red.500" />
      </HStack>
      <Text fontSize="4xl">An Error Has Occurred</Text>
      <Text fontSize="2xl">
        {'Try logging out and refreshing the page. If the problem persists, please reach out to our '}
        <Link href={SOFTWARE_ENGINEERS_SLACK_CHANNEL} color="teal.500" isExternal>
          engineers.
        </Link>
      </Text>
      {process.env.NODE_ENV !== 'production' && (
        <Accordion defaultIndex={[0]} allowMultiple className="w-full my-6">
          <AccordionItem>
            <AccordionButton>
              <Box className="w-full flex flex-row items-center">
                <Text>Details</Text>
                <AccordionIcon />
              </Box>
            </AccordionButton>
            <AccordionPanel>{errorInfo.componentStack}</AccordionPanel>
          </AccordionItem>
        </Accordion>
      )}
      <Box>
        <Button onClick={() => window.history.go(-1)} leftIcon={<LuRepeat />} variant="primary">
          Go back
        </Button>
      </Box>
    </Box>
  </Box>
);

export default Error;
