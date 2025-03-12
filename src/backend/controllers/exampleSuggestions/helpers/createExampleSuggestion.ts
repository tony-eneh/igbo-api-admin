import { PrismaClient } from '@prisma/client';
import mongoose, { Connection } from 'mongoose';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import {
  prismaSearchPreExistingExampleSuggestions,
  searchPreExistingExampleSuggestionsRegexQuery,
} from 'src/backend/controllers/utils/queries';
import { exampleSuggestionSchema } from 'src/backend/models/ExampleSuggestion';
import SuggestionSourceEnum from 'src/backend/shared/constants/SuggestionSourceEnum';

/**
 * Creates and saves a new Example Suggestion in the database
 * @param data ExampleClientData
 * @param mongooseConnection Connection
 * @returns Newly created Example Suggestion document
 */
const createExampleSuggestion = async (
  data: Interfaces.ExampleClientData,
  mongooseConnection: Connection,
  prismaClient: PrismaClient,
): Promise<Interfaces.ExampleSuggestion> => {
  const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
    'ExampleSuggestion',
    exampleSuggestionSchema,
  );
  if (data.source.text) {
    const query = searchPreExistingExampleSuggestionsRegexQuery({ text: data.source.text, projectId: data.projectId });
    const identicalExampleSuggestions = prismaClient
      ? await prismaSearchPreExistingExampleSuggestions({
          prismaClient,
          text: data.source.text,
          projectId: data.projectId,
        })
      : await ExampleSuggestion.find(query);

    if (identicalExampleSuggestions.length) {
      throw new Error(
        'There is an existing Example Suggestion with the same Igbo text. Please edit the existing Example Suggestion',
      );
    }
  }

  if (!prismaClient) {
    const newExampleSuggestion = new ExampleSuggestion(data) as Interfaces.ExampleSuggestion;
    const savedExampleSuggestion = await newExampleSuggestion.save().catch((err) => {
      throw new Error(err.message || 'An error has occurred while saving sentence, double check your provided data.');
    });
    return savedExampleSuggestion;
  }

  console.log('creating example suggestion with Prisma');
  const now = new Date();
  // @ts-expect-error
  return prismaClient.examplesuggestions.create({
    data: {
      id: new mongoose.Types.ObjectId().toString(),
      projectId,
      authorEmail: '',
      authorId: data.authorId,
      style: data.style || 'no_style',
      userComments: '',
      editorsNotes: '',
      nsibidi: '',
      nsibidiCharacters: [],
      origin: SuggestionSourceEnum.INTERNAL,
      exampleForSuggestion: data.exampleForSuggestion || false,
      meaning: data.meaning || '',
      createdAt: now,
      updatedAt: now,
      source: {
        _id: new mongoose.Types.ObjectId().toString(),
        text: data.source.text,
        createdAt: now,
        updatedAt: now,
        approvals: [],
        authorId: data.source.authorId,
        denials: [],
        language: data.source.language,
        pronunciations: data.source.pronunciations.map((p: Interfaces.PronunciationSchema) => ({
          approvals: [],
          audio: p.audio,
          speaker: p.speaker,
          review: false,
          denials: [],
          archived: false,
        })),
      },
      translations: data.translations.map((t) => ({
        _id: new mongoose.Types.ObjectId().toString(),
        createdAt: now,
        updatedAt: now,
        text: t.text,
        language: t.language,
        authorId: t.authorId,
        approvals: [],
        denials: [],
        pronunciations: t.pronunciations.map((tp) => ({
          _id: new mongoose.Types.ObjectId().toString(),
          createdAt: now,
          updatedAt: now,
          audio: tp.audio,
          speaker: tp.speaker,
          archived: false,
          approvals: [],
          denials: [],
          review: false,
        })),
      })),
    },
  });
};

export default createExampleSuggestion;
