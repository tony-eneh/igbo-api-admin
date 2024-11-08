import mongoose from 'mongoose';
import { toObjectPlugin } from 'src/backend/models/plugins';

const { Types, Schema } = mongoose;

/**
 * Audio pronunciation metadata schema used to count total number of audio
 */
export const audioPronunciationSchema = new Schema(
  {
    objectId: { type: String, required: true, index: true },
    size: { type: Number, required: true },
    prevSize: { type: Number, default: -1 },
    speakerId: { type: String, index: true },
    projectId: { type: Types.ObjectId, ref: 'Project', index: true },
  },
  { toObject: toObjectPlugin, timestamps: true },
);

mongoose.model('AudioPronunciation', audioPronunciationSchema);
