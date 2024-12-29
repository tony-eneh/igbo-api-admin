import { Connection } from 'mongoose';
import { exampleSchema } from 'src/backend/models/Example';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { PrismaClient } from '@prisma/client';
import { v4 as uuid } from 'uuid';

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
) =>
  prismaClient.examples.create({
    data: {
      id: uuid(),
      projectId,
      style: data.style || '',
      updatedAt: new Date(),
      source: {
        id: data.source._id,
        text: data.source.text,
        language: data.source.language,
        pronunciations: data.source.pronunciations.map((p: Interfaces.PronunciationSchema) => ({
          approvals: p.approvals,
          audio: p.audio,
          speaker: p.speaker,
          review: p.review,
          denials: p.denials,
          archived: p.archived,
        })),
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
        approvals: data.source.approvals,
        denials: data.source.denials,
        authorId: data.source.authorId,
      },
    },
  });

export default createExample;
