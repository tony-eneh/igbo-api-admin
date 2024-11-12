import { Document } from 'mongoose';

export interface ViewableSectionData {
  title: string;
  description: string;
  creatorId: string;
  projectId: string;
}

export interface ViewableSection extends Document, ViewableSectionData {}
