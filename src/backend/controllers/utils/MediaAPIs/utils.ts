import {
  deleteAudioPronunciationByObjectIdHelper,
  getAudioPronunciationByIdHelper,
  postAudioPronunciationHelper,
  putAudioPronunciationHelper,
} from 'src/backend/controllers/audioPronunciations';
import AudioEventType from 'src/backend/shared/constants/AudioEventType';
import { connectDatabase, disconnectDatabase } from 'src/backend/utils/database';

/**
 * Handles creating AudioPronunciation documents depending on the action
 * @returns
 */
export const handleAudioPronunciation = async ({
  key,
  size,
  event,
  speakerId,
  projectId,
}: {
  key: string;
  size?: number;
  event: AudioEventType;
  speakerId?: string;
  projectId?: string;
}): Promise<any> => {
  try {
    const mongooseConnection = await connectDatabase();
    // Handles DELETE events
    if (event === AudioEventType.DELETE) {
      return await deleteAudioPronunciationByObjectIdHelper({ mongooseConnection, objectId: key });
    }
    const existingAudioPronunciation = await getAudioPronunciationByIdHelper({ mongooseConnection, objectId: key });

    // Handles PUT and COPY events
    if (existingAudioPronunciation) {
      await disconnectDatabase();
      return await putAudioPronunciationHelper({
        mongooseConnection,
        objectId: key,
        body: {
          prevSize: existingAudioPronunciation.size,
          size,
          speakerId,
          projectId,
        },
      });
    }
    // Handles POST events
    await disconnectDatabase();
    return await postAudioPronunciationHelper({
      mongooseConnection,
      objectId: key,
      size,
      speakerId,
      projectId,
    });
  } catch (err) {
    await disconnectDatabase();
    return null;
  }
};
