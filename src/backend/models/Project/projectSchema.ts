import mongoose from 'mongoose';
import { toObjectPlugin } from 'src/backend/models/plugins';
import EntityStatus from 'src/backend/shared/constants/EntityStatus';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';
import LicenseType from 'src/backend/shared/constants/LicenseType';
import ProjectType from 'src/backend/shared/constants/ProjectType';
import VisibilityType from 'src/backend/shared/constants/VisibilityType';

const { Schema } = mongoose;

export const projectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    status: { type: String, enum: Object.values(EntityStatus), required: true },
    visibility: { type: String, enum: Object.values(VisibilityType), default: VisibilityType.UNSPECIFIED },
    license: { type: String, enum: Object.values(LicenseType), default: LicenseType.UNSPECIFIED },
    languages: { type: [{ type: String, enum: Object.values(LanguageEnum) }], default: [] },
    types: { type: [{ type: String, enum: Object.values(ProjectType), default: ProjectType.UNSPECIFIED }] },
    ownerFirebaseId: { type: String, required: true, index: true },
    // TODO: add isSelfHosted
    // isSelfHosted: { type: Boolean, required: true, index: true },
  },
  {
    toObject: toObjectPlugin,
    timestamps: true,
  },
);
