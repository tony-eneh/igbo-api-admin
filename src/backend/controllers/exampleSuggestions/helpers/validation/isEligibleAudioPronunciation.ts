import * as Interfaces from 'src/backend/controllers/utils/interfaces';

/**
 * Determines if the current audio pronunciation is a valid recording, eligible to be merged
 * @param param0 pronunciation and uid
 * @returns Boolean if the audio pronunciation is a valid recording
 */
const isEligibleAudioPronunciation = ({
  pronunciation,
  uid,
}: {
  pronunciation: Interfaces.PronunciationData;
  uid: string;
}): boolean => {
  if (pronunciation.speaker !== uid) {
    return false;
  }
  if (!pronunciation.audio.startsWith('https://')) {
    return false;
  }
  return true;
};

export default isEligibleAudioPronunciation;
