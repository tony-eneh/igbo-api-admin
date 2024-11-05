import { Connection } from 'mongoose';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { audioPronunciationSchema } from 'src/backend/models/AudioPronunciation';

/**
 * Gets an AudioPronunciation by its object Id
 * @param param0
 * @returns Single AudioPronunciation
 */
export const getAudioPronunciationByIdHelper = async ({
  mongooseConnection,
  objectId,
}: {
  mongooseConnection: Connection;
  objectId: string;
}): Promise<Interfaces.AudioPronunciation> => {
  const AudioPronunciation = mongooseConnection.model<Interfaces.AudioPronunciation>(
    'AudioPronunciation',
    audioPronunciationSchema,
  );
  return AudioPronunciation.findOne({ objectId });
};

/**
 * Gets an AudioPronunciation by its object Ids
 * @param param0
 * @returns Multiple AudioPronunciation
 */
export const getAudioPronunciationsByObjectIdsHelper = async ({
  mongooseConnection,
  objectIds,
}: {
  mongooseConnection: Connection;
  objectIds: string[];
}): Promise<Interfaces.AudioPronunciation[]> => {
  const AudioPronunciation = mongooseConnection.model<Interfaces.AudioPronunciation>(
    'AudioPronunciation',
    audioPronunciationSchema,
  );
  return AudioPronunciation.find({ objectId: { $in: objectIds } });
};

/**
 * Gets an AudioPronunciation by its project Id
 * @param param0
 * @returns Multiple AudioPronunciation
 */
export const getAudioPronunciationsByProjectIdHelper = async ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<Interfaces.AudioPronunciation[]> => {
  const AudioPronunciation = mongooseConnection.model<Interfaces.AudioPronunciation>(
    'AudioPronunciation',
    audioPronunciationSchema,
  );
  return AudioPronunciation.find({ projectId });
};

/**
 * Gets an AudioPronunciation by its speaker Id
 * @param param0
 * @returns Multiple AudioPronunciation
 */
export const getAudioPronunciationsBySpeakerIdHelper = async ({
  mongooseConnection,
  speakerId,
}: {
  mongooseConnection: Connection;
  speakerId: string;
}): Promise<Interfaces.AudioPronunciation[]> => {
  const AudioPronunciation = mongooseConnection.model<Interfaces.AudioPronunciation>(
    'AudioPronunciation',
    audioPronunciationSchema,
  );
  return AudioPronunciation.find({ speakerId });
};
