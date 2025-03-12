import {
  Box,
  Button,
  Heading,
  HStack,
  Image,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalOverlay,
  Text,
} from '@chakra-ui/react';
import { noop, times } from 'lodash';
import React, { ReactElement, useState } from 'react';
import { LuArrowRight } from 'react-icons/lu';
import { OnboardingConfig } from 'src/App/managers/components/OnboardingModal/configs/ConfigInterface';

const OnboardingModal = ({
  isOpen,
  onClose,
  onboardingConfig,
}: {
  isOpen: boolean;
  onClose: () => void;
  onboardingConfig: OnboardingConfig[];
}): ReactElement => {
  const [index, setIndex] = useState(0);
  const step = onboardingConfig[index];
  const lastStep = index === onboardingConfig.length - 1;
  return (
    <Modal isOpen={isOpen} onClose={noop} closeOnEsc={false} isCentered scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent transition="all .2s ease">
        {step.image.includes('youtu') ? (
          <iframe
            className="w-full"
            height="315"
            src={step.image}
            title="YouTube video player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
          />
        ) : (
          <Image
            src={step.image}
            alt="Demo image"
            borderBottomWidth="1px"
            borderBottomColor="gray.200"
            borderBottomStyle="solid"
            borderTopRadius="md"
          />
        )}
        <ModalBody>
          <Heading fontSize="xl" mt={2}>
            {step.title}
          </Heading>
          <Text>{step.description}</Text>
        </ModalBody>

        <ModalFooter>
          <HStack width="full" justifyContent="space-between">
            <HStack gap={2}>
              {times(onboardingConfig.length).map((_, stepIndex) => (
                <Box
                  key={`${new Date()}`}
                  height={stepIndex === index ? '10px' : '8px'}
                  width={stepIndex === index ? '10px' : '8px'}
                  backgroundColor={stepIndex === index ? 'gray.600' : 'gray.400'}
                  borderRadius="full"
                  cursor="pointer"
                  onClick={() => setIndex(stepIndex)}
                />
              ))}
            </HStack>
            <Button
              variant="primary"
              mr={3}
              onClick={lastStep ? onClose : () => setIndex(index + 1)}
              {...(!lastStep ? { rightIcon: <LuArrowRight /> } : {})}
            >
              {lastStep ? 'Done' : 'Next'}
            </Button>
          </HStack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};
export default OnboardingModal;
