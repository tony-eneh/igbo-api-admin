import { Connection } from 'mongoose';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import {
  prismaSearchPreExistingExampleSuggestions,
  searchPreExistingExampleSuggestionsRegexQuery,
} from 'src/backend/controllers/utils/queries';
import { exampleSuggestionSchema } from 'src/backend/models/ExampleSuggestion';
import { PrismaClient } from '@prisma/client';
import { v4 as uuid } from 'uuid';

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
  projectId: string,
): Promise<Interfaces.ExampleSuggestion> => {
  const ExampleSuggestion = mongooseConnection.model<Interfaces.ExampleSuggestion>(
    'ExampleSuggestion',
    exampleSuggestionSchema,
  );
  if (data.source.text) {
    const query = searchPreExistingExampleSuggestionsRegexQuery({ text: data.source.text });
    const identicalExampleSuggestions = prismaClient
      ? await prismaSearchPreExistingExampleSuggestions({ prismaClient, text: data.source.text })
      : await ExampleSuggestion.find(query);

    if (identicalExampleSuggestions.length) {
      throw new Error(
        'There is an existing Example Suggestion with the same Igbo text. Please edit the existing Example Suggestion',
      );
    }
  }

  const newExampleSuggestion = new ExampleSuggestion(data) as Interfaces.ExampleSuggestion;
  const savedExampleSuggestion = await newExampleSuggestion.save().catch((err) => {
    throw new Error(err.message || 'An error has occurred while saving sentence, double check your provided data.');
  });
  if (prismaClient) {
    // @ts-ignore
    return prismaClient.examplesuggestions.create({
      data: {
        id: uuid(),
        projectId,
        // @ts-ignore
        v: '',
        // TODO: complete these fields
        style: data.style || '',
        // pronunciations: [],
        userComments: '',
        editorsNotes: '',
        exampleForSuggestion: data.exampleForSuggestion || false,
        meaning: data.meaning || '',
        updatedAt: new Date(),
        source: {
          id: data.source._id,
          createdAt: new Date(),
          updatedAt: new Date(),
          approvals: data.source.approvals,
          authorId: data.source.authorId,
          denials: data.source.denials,
          language: data.source.language,
          pronunciations: data.source.pronunciations.map((p: Interfaces.PronunciationSchema) => ({
            approvals: p.approvals,
            audio: p.audio,
            speaker: p.speaker,
            review: p.review,
            denials: p.denials,
            archived: p.archived,
          })),
          text: data.source.text,
        },
        translations: data.translations.map((t) => ({
          id: t._id,
          createdAt: new Date(),
          updatedAt: new Date(),
          approvals: t.approvals,
          authorId: t.authorId,
          denials: t.denials,
          language: t.language,
          pronunciations: t.pronunciations.map((tp) => ({
            id: tp._id,
            createdAt: new Date(),
            updatedAt: new Date(),
            approvals: tp.approvals,
            archived: tp.archived,
            audio: tp.audio,
            denials: tp.denials,
            review: tp.review,
            speaker: tp.speaker,
          })),
          text: t.text,
        })),
      },
    });
  }

  return savedExampleSuggestion;
};

export default createExampleSuggestion;
