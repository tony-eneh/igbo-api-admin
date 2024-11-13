import mongoose from 'mongoose';
import Collection from 'src/shared/constants/Collection';
import CollectionToDbCollectionMap from 'src/shared/constants/CollectionToDbCollectionMap';
import { toJSONPlugin, toObjectPlugin } from './plugins';

const { Schema, Types } = mongoose;

export const viewableSectionEntitySchema = new Schema(
  {
    viewableSectionId: { type: Types.ObjectId, ref: 'ViewableSection', required: true, index: true },
    entityType: { type: String, enum: Object.values(Collection), required: true, index: true },
    entityId: {
      type: Types.ObjectId,
      ref: function () {
        return CollectionToDbCollectionMap[this.entityType as Collection];
      },
      index: true,
    },
  },
  { toObject: toObjectPlugin, timestamps: true },
);

toJSONPlugin(viewableSectionEntitySchema);

mongoose.model('ViewableSectionEntity', viewableSectionEntitySchema);
