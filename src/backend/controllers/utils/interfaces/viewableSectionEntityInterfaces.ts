import { Document } from 'mongoose';
import Collection from 'src/shared/constants/Collection';

export interface ViewableSectionEntityData {
  viewableSectionId: string;
  entityType: Collection;
  entityId: string;
}

export interface ViewableSectionEntity extends Document, ViewableSectionEntityData {}
