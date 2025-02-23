import { Prisma, PrismaClient } from '@prisma/client';
import { NextFunction, Response } from 'express';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import { getObjectDataSourceByProjectId } from 'src/backend/controllers/objectDataSources';
import { getRelationalDataSourceByProjectId } from 'src/backend/controllers/relationalDataSources';
import { EditorRequest } from 'src/backend/controllers/utils/interfaces';
import { handleUploadingAudio } from '../models/plugins/examplePronunciationHook';

const saveExampleSuggestionHelper = async (
  data:
    | Prisma.examplesuggestionsCreateInput
    | Prisma.examplesuggestionsUpdateInput
    | Prisma.examplesuggestionsCreateManyInput,
  operation: 'create' | 'update' | 'createManyAndReturn',
  projectId: string,
  accessKey?: string,
  secretKey?: string,
  region?: string,
  bucket?: string,
) => {
  // Normalize text
  // @ts-expect-error
  if (data.source?.text) {
    // @ts-expect-error
    data.source.text = (data.source.text || '').normalize('NFD');
  }

  // Early return if update doesn't include audio or data ID
  if (!data.id || !data.source) return;

  // Upload audio
  const currentDocument = { source: { pronunciations: [] }, translations: [], projectId: '' };
  const isNew = operation.startsWith('create');
  await Promise.all(
    await handleUploadingAudio(
      data.id.toString(),
      // @ts-ignore
      data.source.pronunciations || [],
      currentDocument.source.pronunciations,
      isNew,
      projectId,
      accessKey,
      secretKey,
      region,
      bucket,
    ),
  );
  // @ts-ignore
  data.translations.map(async ({ pronunciations }: { pronunciations: Interfaces.PronunciationSchema[] }) => {
    Promise.all(
      await handleUploadingAudio(
        data.id.toString(),
        pronunciations,
        [],
        isNew,
        projectId,
        accessKey,
        secretKey,
        region,
        bucket,
      ),
    );
  });
};

const injectSelfHostedDataSource = async (req: EditorRequest, res: Response, next: NextFunction): Promise<void> => {
  const { mongooseConnection, project } = req;
  const projectId = project.id.toString();

  try {
    // TODO: once we added self hosted to project, we will uncomment this line
    // if (project.isSelfHosted) {
    if (false) {
      const relationalDataSource = await getRelationalDataSourceByProjectId({
        mongooseConnection,
        projectId,
      });
      const objectDataSource = await getObjectDataSourceByProjectId({
        mongooseConnection,
        projectId,
      });

      const hasExternalS3 = objectDataSource !== null;

      if (relationalDataSource) {
        const prisma = new PrismaClient({
          datasources: { db: { url: relationalDataSource.uri } },
        }).$extends({
          query: {
            examplesuggestions: {
              async $allOperations({ operation, args, query }) {
                const projectId = req.project.id.toString();
                if (operation === 'create' || operation === 'update') {
                  await saveExampleSuggestionHelper(
                    args.data,
                    operation,
                    projectId,
                    hasExternalS3 ? objectDataSource.accessKey : undefined,
                    hasExternalS3 ? objectDataSource.secretAccessKey : undefined,
                    hasExternalS3 ? objectDataSource.region : undefined,
                    hasExternalS3 ? objectDataSource.bucket : undefined,
                  );
                } else if (operation === 'createManyAndReturn') {
                  // Map over the same logic being done above
                  (args.data as Prisma.examplesuggestionsCreateManyInput[]).map(
                    async (input) =>
                      // eslint-disable-next-line @typescript-eslint/return-await
                      await saveExampleSuggestionHelper(
                        input,
                        operation,
                        projectId,
                        hasExternalS3 ? objectDataSource.accessKey : undefined,
                        hasExternalS3 ? objectDataSource.secretAccessKey : undefined,
                        hasExternalS3 ? objectDataSource.region : undefined,
                        hasExternalS3 ? objectDataSource.bucket : undefined,
                      ),
                  );
                }
                return query(args);
              },
            },
          },
        });
        // @ts-expect-error
        req.prismaClient = prisma;
      }

      if (objectDataSource) {
        req.objectDataSource = objectDataSource;
      }
    }

    // @ts-expect-error
    req.prismaClient = prisma;
  } catch (err) {
    throw new Error('Unable to inject Prisma client and object data source.');
  }
  return next();
};

export default injectSelfHostedDataSource;
