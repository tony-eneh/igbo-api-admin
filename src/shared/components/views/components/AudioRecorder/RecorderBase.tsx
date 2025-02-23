import { Badge, Box, HStack, Text, useBreakpointValue, useToast } from '@chakra-ui/react';
import React, { ReactElement, useEffect } from 'react';
import ReactAudioPlayer from 'react-audio-player';
import useRecorder from 'src/hooks/useRecorder';
import RecordButton from 'src/shared/components/views/components/AudioRecorder/components/RecordButton';
import ResetButton from 'src/shared/components/views/components/AudioRecorder/components/ResetButton';
import StopButton from 'src/shared/components/views/components/AudioRecorder/components/StopButton';
import FormHeader from '../FormHeader';

const convertToTime = (seconds) => new Date(seconds * 1000).toISOString().slice(14, 19);

const RecorderBase = ({
  path,
  formTitle,
  formTooltip,
  warningMessage,
  hideTitle = false,
  onStartRecording,
  onStopRecording,
  onResetRecording,
  audioValue,
  toastEnabled = true,
  isMinimal = false,
}: {
  path: string;
  formTitle?: string;
  formTooltip?: string;
  warningMessage?: string;
  hideTitle?: boolean;
  onStartRecording: () => void;
  onStopRecording: (audioBlob: string) => void;
  onResetRecording: () => void;
  audioValue?: string;
  toastEnabled?: boolean;
  isMinimal?: boolean;
}): ReactElement => {
  const [audioBlob, isRecording, startRecording, stopRecording, recordingDuration] = useRecorder();
  const toast = useToast();
  const pronunciationValue = typeof audioValue === 'string' ? audioValue : audioBlob;
  const showAudioPlayer = pronunciationValue && !isRecording;
  const audioPlayerWidth = useBreakpointValue({
    base: '150px',
    md: 'var(--chakra-sizes-sm)',
    lg: 'var(--chakra-sizes-lg)',
    xl: 'var(--chakra-sizes-xl)',
  });

  const shouldRenderNewPronunciationLabel = () => pronunciationValue && pronunciationValue.startsWith('data');

  const renderStatusLabel = () => (
    <Box className="text-center flex flex-row justify-center w-full" data-test={`${path}-audio-playback-container`}>
      {showAudioPlayer ? (
        <>
          <HStack alignItems="center" justifyContent="start" data-test={`${path}-audio-playback`}>
            <ReactAudioPlayer
              style={{ height: '40px', width: audioPlayerWidth }}
              id="audio"
              src={pronunciationValue}
              controls
            />
          </HStack>
        </>
      ) : !pronunciationValue && !isRecording ? (
        <HStack
          height="40px"
          width="full"
          maxWidth={audioPlayerWidth}
          backgroundColor="white"
          justifyContent="center"
          alignItems="center"
        >
          <Badge colorScheme="gray">No recorded audio</Badge>
        </HStack>
      ) : null}
    </Box>
  );

  useEffect(() => {
    onStopRecording(audioBlob);

    if (audioBlob && toastEnabled) {
      toast({
        title: 'Recorded new audio',
        position: 'top-right',
        variant: 'left-accent',
        description: 'A new audio pronunciation has been recorded',
        status: 'success',
        duration: 4000,
        isClosable: true,
      });
    }
  }, [audioBlob]);

  const handleOnStartRecording = () => {
    startRecording();
    onStartRecording();
  };

  const MinimalRecorderBase = () =>
    !isRecording ? (
      <HStack gap={2}>
        {showAudioPlayer ? null : <RecordButton onClick={handleOnStartRecording} path={path} />}
        {showAudioPlayer ? (
          <>
            <ReactAudioPlayer style={{ height: '40px', width: '120px' }} id="audio" src={pronunciationValue} controls />
            <ResetButton onClick={onResetRecording} path={path} />
          </>
        ) : null}
      </HStack>
    ) : (
      <>
        <StopButton onClick={stopRecording} path={path} />
        <canvas id="canvas" height={20} style={{ width: audioPlayerWidth }} />
        <Box style={{ fontFamily: 'monospace' }}>{convertToTime(recordingDuration)}</Box>
      </>
    );

  return isMinimal ? (
    <MinimalRecorderBase />
  ) : (
    <Box className="flex flex-col w-full my-2">
      {!hideTitle ? <FormHeader title={formTitle} tooltip={formTooltip} /> : null}
      <Box
        data-test="word-pronunciation-input-container"
        width="full"
        className="flex flex-col justify-center items-center rounded"
        borderWidth="2px"
        borderColor="gray.300"
        backgroundColor="white"
        borderRadius="md"
        p={3}
      >
        <HStack alignItems="center" justifyContent="start" gap={4} width="full">
          {!isRecording ? (
            <Box className="flex flex-col justify-center items-center space-y-1 w-full">
              <HStack alignItems="center" gap={4} width="full">
                <RecordButton onClick={handleOnStartRecording} path={path} />
                {renderStatusLabel()}
                <ResetButton onClick={onResetRecording} path={path} />
              </HStack>
              <Badge
                colorScheme="green"
                visibility={shouldRenderNewPronunciationLabel() ? 'visible' : 'hidden'}
                pointerEvents={shouldRenderNewPronunciationLabel() ? 'auto' : 'none'}
              >
                New recorded audio
              </Badge>
            </Box>
          ) : (
            <Box>
              <Box className="flex flex-row justify-center items-center space-x-3">
                <StopButton onClick={stopRecording} path={path} />
                <canvas id="canvas" height={20} style={{ width: audioPlayerWidth }} />
                <Box style={{ fontFamily: 'monospace' }} className="flex flex-row justify-center items-center">
                  {convertToTime(recordingDuration)}
                </Box>
              </Box>
              {renderStatusLabel()}
            </Box>
          )}
        </HStack>
        {warningMessage ? (
          <Box mt={2} p={2} backgroundColor="yellow.100" borderRadius="md" data-test="audio-recording-warning-message">
            <Text color="yellow.700" fontSize="sm">
              {warningMessage}
            </Text>
          </Box>
        ) : null}
      </Box>
    </Box>
  );
};

export default RecorderBase;
