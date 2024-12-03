import mongoose from 'mongoose';
import { toObjectPlugin } from 'src/backend/models/plugins';
import { updateAudioPronunciationPaywall } from 'src/backend/models/plugins/paywallHook';
import { BIT_RATE } from 'src/backend/shared/constants/AudioMetadata';

const { Types, Schema } = mongoose;

/**
 * Audio pronunciation metadata schema used to count total number of audio
 */
export const audioPronunciationSchema = new Schema(
  {
    objectId: { type: String, required: true, index: true },
    size: { type: Number, required: true },
    prevSize: { type: Number, default: -1 },
    bitRate: { type: Number, default: BIT_RATE },
    speakerId: { type: String, index: true },
    projectId: { type: Types.ObjectId, ref: 'Project', index: true },
  },
  { toObject: toObjectPlugin, timestamps: true },
);

updateAudioPronunciationPaywall(audioPronunciationSchema);

mongoose.model('AudioPronunciation', audioPronunciationSchema);
