import moment from 'moment';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';

const TIMESTAMP_FORMAT = 'MMM, YYYY';

const handleSentenceRecordingCount = async ({
  audioPronunciation,
  final,
}: {
  audioPronunciation: Interfaces.AudioPronunciation;
  final: { [key: string]: { count: number; bytes: number } };
}): Promise<void> => {
  const pronunciationMonth = moment(audioPronunciation?.updatedAt).startOf('month').format(TIMESTAMP_FORMAT);
  if (!final[pronunciationMonth]) {
    final[pronunciationMonth] = { count: 0, bytes: 0 };
  }
  final[pronunciationMonth].count += 1;

  if (audioPronunciation) {
    final[pronunciationMonth].bytes += audioPronunciation.size;
  }
};

export default handleSentenceRecordingCount;
