import { Document } from 'mongoose';
import { FormattedUser } from 'src/backend/controllers/utils/interfaces/userInterfaces';

export interface PronunciationData {
  audio: string;
  speaker: string | FormattedUser;
  review: boolean;
  approvals: string[];
  denials: string[];
  archived: boolean;
}

export interface PronunciationSchema extends PronunciationData {
  _id: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AudioPronunciationData {
  objectId: string;
  size: number;
  prevSize?: number;
  speakerId: string;
  projectId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AudioPronunciation extends AudioPronunciationData, Document {}
