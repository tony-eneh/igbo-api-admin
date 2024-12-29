import { Prisma, PrismaClient } from '@prisma/client';
import { NextFunction, Response } from 'express';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
// import { getObjectDataSourceByProjectId } from 'src/backend/controllers/objectDataSources';
// import { getRelationalDataSourceByProjectId } from 'src/backend/controllers/relationalDataSources';
import { EditorRequest } from 'src/backend/controllers/utils/interfaces';
import { handleUploadingAudio } from '../models/plugins/examplePronunciationHook';

const saveExampleSuggestionHelper = async (
  data:
    | Prisma.examplesuggestionsCreateInput
    | Prisma.examplesuggestionsUpdateInput
    | Prisma.examplesuggestionsCreateManyInput,
  operation: 'create' | 'update' | 'createManyAndReturn',
  projectId: string,
) => {
  // Normalize text
  // @ts-ignore
  data.source.text = (data.source.text || '').normalize('NFD');

  // Upload audio
  const currentDocument = { source: { pronunciations: [] }, translations: [], projectId: '' };
  await Promise.all(
    await handleUploadingAudio(
      data.id.toString(),
      // @ts-ignore
      data.source.pronunciations || [],
      currentDocument.source.pronunciations,
      operation.startsWith('create'),
      projectId,
    ),
  );
  // @ts-ignore
  return data.translations.map(
    async ({ pronunciations }: { pronunciations: Interfaces.PronunciationSchema[] }, index) => {
      Promise.all(
        await handleUploadingAudio(
          data.id.toString(),
          pronunciations,
          currentDocument.translations[index].pronunciations,
          true,
          projectId,
        ),
      );
    },
  );
};

export default async (req: EditorRequest, res: Response, next: NextFunction): Promise<void> => {
  // const { mongooseConnection, project } = req;
  // const projectId = project.id.toString();

  try {
    // if (project.isSelfHosted) {
    // if (false) {
    //   const relationalDataSource = await getRelationalDataSourceByProjectId({
    //     mongooseConnection,
    //     projectId,
    //   });
    //   const objectDataSource = await getObjectDataSourceByProjectId({
    //     mongooseConnection,
    //     projectId,
    //   });

    //   if (relationalDataSource) {
    //     const prisma = new PrismaClient({
    //       datasources: { db: { url: relationalDataSource.uri } },
    //     });
    //     req.prismaClient = prisma;
    //   }

    //   if (objectDataSource) {
    //     req.objectDataSource = objectDataSource;
    //   }
    // }
    const prisma = new PrismaClient({
      // datasources: {
      //   db: {
      //     url: <INSERT URL HERE> OR USE .ENV
      //   },
      // },
    });
    prisma.$extends({
      query: {
        examplesuggestions: {
          async $allOperations({ operation, args, query }) {
            const projectId = req.project.id.toString();
            if (operation === 'create' || operation === 'update') {
              saveExampleSuggestionHelper(args.data, operation, projectId);
            } else if (operation === 'createManyAndReturn') {
              // Map over the same logic being done above
              (args.data as Prisma.examplesuggestionsCreateManyInput[]).map((input) =>
                saveExampleSuggestionHelper(input, operation, projectId),
              );
            }
            return query(args);
          },
        },
      },
    });

    req.prismaClient = prisma;
  } catch (err) {
    throw new Error('Unable to inject Prisma client and object data source.');
  }
  return next();
};
