import { Box, Text, VStack } from '@chakra-ui/react';
import { compact, noop } from 'lodash';
import React, { ReactElement, useState } from 'react';
import { usePermissions } from 'react-admin';
import ReactAudioPlayer from 'react-audio-player';
import { Translation } from 'src/backend/controllers/utils/interfaces';
import LanguageLabels from 'src/backend/shared/constants/LanguageLabels';
import SpeakerNameManager from 'src/Core/Collections/components/SpeakerNameManager/SpeakerNameManager';
import useFetchSpeakers from 'src/hooks/useFetchSpeakers';
import useFirebaseUid from 'src/hooks/useFirebaseUid';
import ResourceReviewer from '../../components/ResourceReviewer';
import { SentenceTranscriptionVerification } from '../../types/SoundboxInterfaces';

const SandboxTranscriptionReviewer = ({
  source,
  review: exampleReview,
  onApprove,
  onDeny,
}: {
  source: Translation;
  review?: SentenceTranscriptionVerification;
  onApprove?: (pronunciationId: string) => void;
  onDeny?: (pronunciationId: string) => void;
}): ReactElement => {
  const [isLoadingSpeakers, setIsLoadingSpeakers] = useState(false);
  const uid = useFirebaseUid();
  const permissions = usePermissions();
  const speakers = useFetchSpeakers({
    permissions,
    setIsLoading: setIsLoadingSpeakers,
    speakerIds: compact([source.pronunciations[0]?.speaker]),
  });
  const { approvals, denials, pronunciations, text, language, _id } = source;
  const { review } = pronunciations?.[0] || { review: false };

  return permissions?.loaded ? (
    <Box className="flex flex-col w-full my-2">
      <Box data-test="word-pronunciation-input-container" width="full">
        <Box key={`soundbox-audio-reviewer-${_id}`}>
          {review && !approvals.includes(uid) && !denials.includes(uid) ? (
            <>
              <ResourceReviewer
                onApprove={onApprove ?? noop}
                onDeny={onDeny ?? noop}
                reviewAction={exampleReview.review}
              >
                <VStack gap={2}>
                  <VStack gap={0}>
                    <Text>{text}</Text>
                    <Text fontSize="sm">{`Language: ${LanguageLabels[language].label}`}</Text>
                  </VStack>
                  <ReactAudioPlayer
                    style={{
                      height: '40px',
                      width: '250px',
                    }}
                    id="audio"
                    src={source.pronunciations[0].audio}
                    controls
                  />
                </VStack>
              </ResourceReviewer>
              <SpeakerNameManager isLoading={isLoadingSpeakers} speakers={speakers} index={0} />
            </>
          ) : null}
        </Box>
      </Box>
    </Box>
  ) : null;
};

export default SandboxTranscriptionReviewer;
