import mongoose from 'mongoose';
import { updateExampleSuggestionPaywall } from 'src/backend/models/plugins/paywallHook';
import ExampleStyleEnum from 'src/backend/shared/constants/ExampleStyleEnum';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';
import SentenceTypeEnum from 'src/backend/shared/constants/SentenceTypeEnum';
import SuggestionSourceEnum from 'src/backend/shared/constants/SuggestionSourceEnum';
import CrowdsourcingType from '../shared/constants/CrowdsourcingType';
import { removeAudioPronunciations, uploadExamplePronunciation } from './plugins/examplePronunciationHook';
import { toJSONPlugin, toObjectPlugin } from './plugins/index';
import { normalizeIgbo } from './plugins/normalizationHooks';

const { Schema, Types } = mongoose;

const audioPronunciationSuggestionSchema = new Schema(
  {
    audio: { type: String, default: '' },
    speaker: { type: String, default: '', index: true },
    archived: { type: Boolean, default: false },
    review: { type: Boolean, default: true },
    approvals: { type: [{ type: String }], default: [] },
    denials: { type: [{ type: String }], default: [] },
  },
  { toObject: toObjectPlugin, timestamps: true },
);

const translationSuggestionSchema = new Schema(
  {
    language: { type: String, enum: Object.values(LanguageEnum), default: LanguageEnum.UNSPECIFIED },
    text: { type: String, default: '', trim: true },
    pronunciations: {
      type: [{ type: audioPronunciationSuggestionSchema }],
      default: [],
    },
    approvals: { type: [{ type: String }], default: [] },
    denials: { type: [{ type: String }], default: [] },
    authorId: { type: String, default: '' },
  },
  { toObject: toObjectPlugin, timestamps: true },
);

export const exampleSuggestionSchema = new Schema(
  {
    originalExampleId: {
      type: Types.ObjectId,
      ref: 'Example',
      default: null,
      index: true,
    },
    type: {
      type: String,
      enum: Object.values(SentenceTypeEnum),
      default: SentenceTypeEnum.DEFAULT,
    },
    source: { type: translationSuggestionSchema, default: { language: LanguageEnum.UNSPECIFIED, text: '' } },
    translations: { type: [{ type: translationSuggestionSchema }], default: [] },
    meaning: { type: String, default: '', trim: true },
    nsibidi: { type: String, default: '' },
    nsibidiCharacters: { type: [{ type: Types.ObjectId, ref: 'NsibidiCharacter' }], default: [] },
    style: {
      type: String,
      enum: Object.values(ExampleStyleEnum),
      default: ExampleStyleEnum.NO_STYLE,
    },
    associatedWords: { type: [{ type: Types.ObjectId }], default: [], index: true },
    associatedDefinitionsSchemas: { type: [{ type: Types.ObjectId }], default: [] },
    exampleForSuggestion: { type: Boolean, default: false },
    editorsNotes: { type: String, default: '' },
    userComments: { type: String, default: '' },
    authorEmail: { type: String, default: '' },
    authorId: { type: String, default: '' },
    approvals: { type: [{ type: String }], default: [] },
    denials: { type: [{ type: String }], default: [] },
    origin: { type: String, default: SuggestionSourceEnum.INTERNAL },
    merged: { type: Types.ObjectId, ref: 'Example', default: null },
    mergedBy: { type: String, default: null },
    userInteractions: { type: [{ type: String }], default: [] },
    crowdsourcing: {
      type: Object,
      validate: (v) => {
        const crowdsourcingKeys = Object.keys(CrowdsourcingType);
        return Object.entries(v).map(([key, value]) => crowdsourcingKeys.includes(key) && typeof value === 'boolean');
      },
      required: false,
      default: Object.keys(CrowdsourcingType).reduce(
        (finalCrowdsourcing, key) => ({
          ...finalCrowdsourcing,
          [key]: false,
        }),
        {},
      ),
    },
    projectId: { type: Types.ObjectId, ref: 'Project', required: true, index: true },
  },
  { toObject: toObjectPlugin, timestamps: true },
);

toJSONPlugin(exampleSuggestionSchema);
uploadExamplePronunciation(exampleSuggestionSchema);
removeAudioPronunciations(exampleSuggestionSchema);
updateExampleSuggestionPaywall(exampleSuggestionSchema);
normalizeIgbo(exampleSuggestionSchema);

exampleSuggestionSchema.index({
  authorId: 1,
  mergedBy: 1,
  updatedAt: -1,
});

mongoose.model('ExampleSuggestion', exampleSuggestionSchema);
