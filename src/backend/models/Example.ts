import mongoose from 'mongoose';
import { updateExamplePaywall } from 'src/backend/models/plugins/paywallHook';
import ExampleStyleEnum from 'src/backend/shared/constants/ExampleStyleEnum';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';
import SentenceTypeEnum from 'src/backend/shared/constants/SentenceTypeEnum';
import SuggestionSourceEnum from 'src/backend/shared/constants/SuggestionSourceEnum';
import { toJSONPlugin, toObjectPlugin } from './plugins';

const { Schema, Types } = mongoose;

const audioPronunciationSchema = new Schema(
  {
    audio: { type: String, default: '' },
    speaker: { type: String, default: '', index: true },
    archived: { type: Boolean, default: false },
  },
  { toObject: toObjectPlugin, timestamps: true },
);

const translationSchema = new Schema(
  {
    language: { type: String, enum: Object.values(LanguageEnum), default: LanguageEnum.UNSPECIFIED },
    text: { type: String, default: '', trim: true },
    pronunciations: {
      type: [{ type: audioPronunciationSchema }],
      default: [],
    },
  },
  { toObject: toObjectPlugin, timestamps: true },
);

export const exampleSchema = new Schema(
  {
    source: { type: translationSchema, default: { language: LanguageEnum.UNSPECIFIED, text: '' } },
    translations: { type: [{ type: translationSchema }], default: [] },
    meaning: { type: String, default: '', trim: true },
    nsibidi: { type: String, default: '' },
    nsibidiCharacters: { type: [{ type: Types.ObjectId, ref: 'NsibidiCharacter' }], default: [] },
    type: {
      type: String,
      enum: Object.values(SentenceTypeEnum),
      default: SentenceTypeEnum.DEFAULT,
    },
    style: {
      type: String,
      enum: Object.values(ExampleStyleEnum),
      default: ExampleStyleEnum.NO_STYLE,
    },
    associatedWords: { type: [{ type: Types.ObjectId, ref: 'Word' }], default: [] },
    associatedDefinitionsSchemas: { type: [{ type: Types.ObjectId }], default: [] },
    archived: { type: Boolean, default: false },
    origin: { type: String, default: SuggestionSourceEnum.INTERNAL },
    viewableSectionIds: { type: [{ type: Types.ObjectId, ref: 'ViewableSection' }], default: [] },
    projectId: { type: Types.ObjectId, ref: 'Project', required: true, index: true },
  },
  { toObject: toObjectPlugin, timestamps: true },
);

toJSONPlugin(exampleSchema);
updateExamplePaywall(exampleSchema);

mongoose.model('Example', exampleSchema);
