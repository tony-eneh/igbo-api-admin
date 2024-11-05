import { Document, Types } from 'mongoose';

export interface PronunciationData {
  audio: string;
  speaker: string;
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
  projectId: Types.ObjectId | string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AudioPronunciation extends AudioPronunciationData, Document {}
