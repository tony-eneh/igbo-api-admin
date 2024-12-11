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
 * Gets an AudioPronunciation by its speaker Id and projectId
 * @param param0
 * @returns Multiple AudioPronunciation
 */
export const getAudioPronunciationsBySpeakerIdAndProjectIdHelper = async ({
  mongooseConnection,
  speakerId,
  projectId,
}: {
  mongooseConnection: Connection;
  speakerId: string;
  projectId: string;
}): Promise<Interfaces.AudioPronunciation[]> => {
  const AudioPronunciation = mongooseConnection.model<Interfaces.AudioPronunciation>(
    'AudioPronunciation',
    audioPronunciationSchema,
  );
  return AudioPronunciation.find({ speakerId, projectId });
};

/**
 * Creates a brand new AudioPronunciation
 * @param param0
 * @returns Newly created AudioPronunciation
 */
export const postAudioPronunciationHelper = async ({
  mongooseConnection,
  objectId,
  size,
  speakerId,
  projectId,
}: {
  mongooseConnection: Connection;
  objectId: string;
  size: number;
  speakerId: string;
  projectId: string;
}): Promise<Interfaces.AudioPronunciation> => {
  const AudioPronunciation = mongooseConnection.model<Interfaces.AudioPronunciation>(
    'AudioPronunciation',
    audioPronunciationSchema,
  );
  const audioPronunciation = new AudioPronunciation({
    objectId,
    size,
    speakerId,
    projectId,
  });

  return audioPronunciation.save();
};

/**
 * Creates a brand new AudioPronunciation
 * @param param0
 * @returns Newly created AudioPronunciation
 */
export const putAudioPronunciationHelper = async ({
  mongooseConnection,
  objectId,
  body,
}: {
  mongooseConnection: Connection;
  objectId: string;
  body: Partial<{
    objectId: string;
    size: number;
    prevSize: number;
    speakerId: string;
    projectId: string;
  }>;
}): Promise<Interfaces.AudioPronunciation> => {
  const AudioPronunciation = mongooseConnection.model<Interfaces.AudioPronunciation>(
    'AudioPronunciation',
    audioPronunciationSchema,
  );
  const audioPronunciation = await AudioPronunciation.findOne({ objectId });

  if (!audioPronunciation) {
    return null;
  }

  Object.entries(body).forEach(([key, value]) => {
    audioPronunciation[key] = value;
  });

  return audioPronunciation.save();
};

/**
 * Delete an Audio Pronunciation
 * @param param0
 * @returns Success message
 */
export const deleteAudioPronunciationByObjectIdHelper = async ({
  mongooseConnection,
  objectId,
}: {
  mongooseConnection: Connection;
  objectId: string;
}): Promise<{ success: boolean }> => {
  const AudioPronunciation = mongooseConnection.model<Interfaces.AudioPronunciation>(
    'AudioPronunciation',
    audioPronunciationSchema,
  );
  await AudioPronunciation.deleteOne({ objectId });

  return { success: true };
};

/**
 * Deletes multiple Audio Pronunciations
 * @param param0
 * @returns Success message
 */
export const deleteAudioPronunciationByProjectIdHelper = async ({
  mongooseConnection,
  projectId,
}: {
  mongooseConnection: Connection;
  projectId: string;
}): Promise<{ success: boolean }> => {
  const AudioPronunciation = mongooseConnection.model<Interfaces.AudioPronunciation>(
    'AudioPronunciation',
    audioPronunciationSchema,
  );
  await AudioPronunciation.deleteMany({ projectId });

  return { success: true };
};
