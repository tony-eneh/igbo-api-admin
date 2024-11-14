import { Document, Types } from 'mongoose';
import {
  PronunciationData,
  PronunciationSchema,
} from 'src/backend/controllers/utils/interfaces/pronunciationInterfaces';
import { ViewableSection } from 'src/backend/controllers/utils/interfaces/viewableSectionInterfaces';
import ExampleStyleEnum from 'src/backend/shared/constants/ExampleStyleEnum';
import LanguageEnum from 'src/backend/shared/constants/LanguageEnum';
import SentenceTypeEnum from 'src/backend/shared/constants/SentenceTypeEnum';
import SuggestionSourceEnum from 'src/backend/shared/constants/SuggestionSourceEnum';

export interface ExampleClientData {
  source: Translation;
  translations: Translation[];
  meaning: string;
  nsibidi: string;
  nsibidiCharacters: string[];
  pronunciations: Partial<PronunciationData>[];
  type: SentenceTypeEnum;
  style: ExampleStyleEnum;
  origin: SuggestionSourceEnum;
  associatedWords: string[];
  associatedDefinitionsSchemas: string[];
  exampleForSuggestion: boolean;
  authorId: string;
  originalExampleId: string;
  userInteractions: string[];
  updatedAt: Date;
  viewableSectionIds: string[];
  projectId: string;
}

export interface Example extends Document, ExampleData {}

export interface Translation {
  _id: string;
  language: LanguageEnum;
  text: string;
  pronunciations: PronunciationSchema[];
  approvals: string[];
  denials: string[];
  authorId: string;
}

export interface OutgoingTranslation {
  language: LanguageEnum;
  text: string;
  pronunciations: PronunciationSchema[];
  approvals: string[];
  denials: string[];
  authorId: string;
}

export interface ExampleData {
  source: Translation;
  translations: Translation[];
  meaning: string;
  nsibidi: string;
  nsibidiCharacters: (Types.ObjectId | string)[];
  associatedWords: string[];
  associatedDefinitionsSchemas: string[];
  type: SentenceTypeEnum;
  style: ExampleStyleEnum;
  origin: SuggestionSourceEnum;
  updatedAt: Date;
  viewableSectionIds: string[];
  viewableSections: ViewableSection[];
  projectId: string;
}
