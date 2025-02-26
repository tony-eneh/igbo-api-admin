import mongoose, { Connection } from 'mongoose';
import { exampleSchema } from 'src/backend/models/Example';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { PrismaClient } from '@prisma/client';

/**
 * Create a new Example object in MongoDB
 * @param data
 * @param mongooseConnection
 * @returns Example
 */
const createExample = (
  data: Interfaces.ExampleClientData,
  mongooseConnection: Connection,
): Promise<Interfaces.Example> => {
  const Example = mongooseConnection.model<Interfaces.Example>('Example', exampleSchema);
  const example = new Example(data);
  return example.save();
};

export const prismaCreateExample = (
  prismaClient: PrismaClient,
  data: Interfaces.ExampleClientData,
  projectId: string,
) => {
  const now = new Date();
  return prismaClient.examples.create({
    data: {
      id: new mongoose.Types.ObjectId().toString(),
      projectId,
      style: data.style || '',
      nsibidi: '',
      nsibidiCharacters: [],
      meaning: data.meaning || '',
      createdAt: now,
      updatedAt: now,
      archived: false,
      source: {
        id: data.source._id,
        text: data.source.text,
        createdAt: now,
        updatedAt: now,
        language: data.source.language,
        approvals: data.source.approvals,
        denials: data.source.denials,
        authorId: data.source.authorId,
        pronunciations: data.source.pronunciations.map((p: Interfaces.PronunciationSchema) => ({
          approvals: p.approvals,
          audio: p.audio,
          speaker: p.speaker,
          review: p.review,
          denials: p.denials,
          archived: p.archived,
        })),
        translations: data.translations.map((t) => ({
          _id: t._id,
          createdAt: now,
          updatedAt: now,
          approvals: t.approvals,
          authorId: '',
          denials: t.denials,
          language: t.language,
          text: t.text,
          pronunciations: t.pronunciations.map((tp) => ({
            _id: tp._id,
            createdAt: now,
            updatedAt: now,
            approvals: tp.approvals,
            archived: tp.archived,
            audio: tp.audio,
            denials: tp.denials,
            review: tp.review,
            speaker: tp.speaker,
          })),
        })),
      },
    },
  });
};

export default createExample;
