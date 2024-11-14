import { Document } from 'mongoose';

export interface ViewableSectionData {
  id: string;
  title: string;
  description: string;
  creatorId: string;
  projectId: string;
}

export interface ViewableSection extends Document, ViewableSectionData {}
