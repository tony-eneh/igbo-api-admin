import { Document, Types } from 'mongoose';

export interface SuggestionData {
  userComments?: string;
  authorEmail?: string;
  authorId?: string;
  approvals?: string[];
  denials?: string[];
  merged?: Types.ObjectId;
  mergedBy?: string;
  userInteractions?: string[];
  twitterPollUrl?: string;
  editorsNotes?: string;
  projectId: string;
}

export interface Suggestion extends Document<SuggestionData, any, any> {
  createdAt: Date;
  updatedAt: Date;
}
