import { PubSub } from '@google-cloud/pubsub';
import { PrismaClient } from '@prisma/client';
import archiver from 'archiver';
import { NextFunction, Response } from 'express';
import { last } from 'lodash';
import { Connection } from 'mongoose';
import fs from 'node:fs';
import stream from 'node:stream';
import { Upload } from '@aws-sdk/lib-storage';
import parquet from 'parquetjs';
import { sendExportedDataset } from 'src/backend/controllers/email';
import { getExamplesHelper } from 'src/backend/controllers/examples';
import { exampleSchema } from 'src/backend/controllers/exports/schemas';
import { CleanedExample, cleanExample } from 'src/backend/controllers/exports/utils';
import * as Interfaces from 'src/backend/controllers/utils/interfaces';
import initializeAPI from 'src/backend/controllers/utils/MediaAPIs/initializeAPI';
import { datasetExportSchema } from 'src/backend/models/DatasetExport';
import PubSubTopic from 'src/backend/shared/constants/PubSubTopic';
import { connectDatabase } from 'src/backend/utils/database';

const { bucket, s3 } = initializeAPI('audio-pronunciations');
// Optimized part size for massive files (50MB). Min is 5MB.
const PART_SIZE_MB = 50;
const PART_SIZE_BYTES = PART_SIZE_MB * 1024 * 1024;

const streamParquetFile = async ({ archiveStream }: { archiveStream: any }) => {
  const parquetPath = '/tmp/export.parquet';
  const fileName = `${new Date().toISOString()}.parquet`;

  try {
    const fileStream = fs.createReadStream(parquetPath);
    archiveStream.append(fileStream, { name: `data/${fileName}` });
  } catch (err) {
    console.trace('An error occurred while writing parquet file:', err.message);
  } finally {
    fs.unlink(parquetPath, () => null);
  }
};

const streamAudioPronunciations = async ({
  archiveStream,
  audioPronunciationIds,
}: {
  archiveStream: any;
  audioPronunciationIds: string[];
}) => {
  for (const pronunciationId of audioPronunciationIds) {
    if (pronunciationId) {
      const params = { Bucket: bucket, Key: pronunciationId };

      try {
        // s3.getObject().createReadStream() returns a readable stream
        const responseStream = s3.getObject(params).createReadStream();
        archiveStream.append(responseStream, { name: `data/${pronunciationId}` });
      } catch (err) {
        console.log('Unable to fetch file:', err);
      }
    } else {
      console.log('Empty pronunciationId, skipping getting from AWS');
    }
  }
};

/**
 * Uploads the final .mp3 + .parquet zip file to S3
 * @param passthrough
 * @param projectId
 * @returns Bucket and Key for zip file
 */
const uploadTask = (passthrough: stream.PassThrough, projectId: string): Promise<[string, string]> =>
  new Promise((resolve, reject) => {
    const key = `projects/${projectId}/exports/${new Date().toISOString()}.zip`;
    const uploader = new Upload({
      client: s3, // The S3 client instance
      params: {
        Bucket: bucket,
        Key: key,
        Body: passthrough,
        ContentType: 'application/zip',
      },
      partSize: PART_SIZE_BYTES, // Chunk size for each part
      queueSize: 4, // Number of concurrent part uploads
    });

    uploader
      .done()
      .then(() => {
        console.log('Zip uploaded:', key);
        resolve([bucket, key]);
      })
      .catch((err) => {
        console.error('FATAL ERROR: S3 Multipart Upload Failed:', err);
        reject(err);
      });
  });

const writeToStreamWriter = async ({
  cleanedExamples,
  writer,
}: {
  cleanedExamples: CleanedExample[];
  writer: { appendRow: (example: CleanedExample) => void; close: () => void };
}) => {
  if (cleanedExamples.length) {
    // Adds all cleaned examples to parquet file
    await Promise.all(
      cleanedExamples.map(async (example) => {
        await writer.appendRow(example);
      }),
    );
  }
};

const streamFiles = async ({
  mongooseConnection,
  projectId,
  archiveStream,
  prismaClient,
}: {
  mongooseConnection: Connection;
  projectId: string;
  archiveStream: { append: (buffer: string, path: string) => void; finalize: () => void };
  prismaClient?: PrismaClient;
}) => {
  console.log('Fetching all Example Sentences with Mongoose cursor');
  const writer = await parquet.ParquetWriter.openFile(exampleSchema, '/tmp/export.parquet');
  const examplesCursor = await getExamplesHelper({ mongooseConnection, projectId, prismaClient })
    .batchSize(500)
    .cursor();
  await examplesCursor.eachAsync(async (example) => {
    console.log('Beginning of example', process.memoryUsage());
    const cleanedExample = cleanExample(example);
    const sourcePronunciations = cleanedExample.source.pronunciations.map(({ audio }) => audio);
    const translationsPronunciations = cleanedExample.translations.flatMap((translation) =>
      translation.pronunciations.map(({ audio }) => audio),
    );
    const audioPronunciationIds = sourcePronunciations.concat(translationsPronunciations);
    // Writes Example Sentences to parquet file
    await writeToStreamWriter({ cleanedExamples: [cleanedExample], writer });
    // Places Audio Pronunciations into archive stream
    console.log('Beginning of streaming audio pronunciations', process.memoryUsage());
    await streamAudioPronunciations({ archiveStream, audioPronunciationIds });
    console.log('End of example', process.memoryUsage());
  });
  examplesCursor.close();
  await writer.close();

  console.log('Created Parquet file and Audio Pronunciation and directory');
  // Places Example Sentence parquet file into archive stream
  await streamParquetFile({ archiveStream });

  archiveStream.finalize();
};

/**
 * Helper to create a new DatasetExport document
 * @param param0
 * @returns DatasetExport
 */
const postDatasetExportHelper = async ({
  mongooseConnection,
  fileName,
  projectId,
}: {
  mongooseConnection: Connection;
  fileName: string;
  projectId: string;
}) => {
  const DatasetExport = mongooseConnection.model<Interfaces.DatasetExportData>('DatasetExport', datasetExportSchema);

  const datasetExport = new DatasetExport({
    fileName,
    projectId,
  });

  const savedExport = await datasetExport.save();
  return savedExport;
};

/**
 * Triggered function from published message for exporting data.
 * @param param0
 */
export const onExportData = async ({
  projectId,
  adminEmail,
}: {
  projectId: string;
  adminEmail: string;
}): Promise<void> => {
  const mongooseConnection = await connectDatabase();
  console.log('Exporting data');
  // TODO: check if self hosted and get from client arg
  // const prismaClient = new PrismaClient();
  const archiveStream = archiver('zip');
  const passthrough = new stream.PassThrough();

  // Initialize archive stream
  archiveStream.pipe(passthrough);
  archiveStream.on('error', (error) => {
    console.error('Archival encountered an error:', error);
    throw new Error(error);
  });

  console.log('Streaming all files');
  const uploadPromise = uploadTask(passthrough, projectId);
  // Stream all files to archive stream, upload to AWS S3, and create DatasetExport
  await streamFiles({ mongooseConnection, projectId, archiveStream });
  const [destinationBucket, exportFileKey] = await uploadPromise;
  await postDatasetExportHelper({ mongooseConnection, projectId, fileName: exportFileKey });

  console.log('Creating download URL');
  // Create download Url for user to access for 24 hours
  const params = {
    Bucket: destinationBucket,
    Key: exportFileKey,
    Expires: 60 * 60 * 24, // 24 hours
  };
  const url = await s3.getSignedUrlPromise('getObject', params);

  try {
    console.log({ exportUrl: url });

    await sendExportedDataset({
      to: adminEmail,
      exportFileName: last(exportFileKey.split('/')),
      downloadUrl: url,
    });
  } catch (err) {
    console.log('Unable to send email to admins about data export:', err.message);
  }
};

/**
 * Publishes messages to export data pubsub to start exporting process
 * @param req Request
 * @param res Response
 * @param next NextFunction
 * @returns Success message
 */
export const postExport = async (
  req: Interfaces.EditorRequest,
  res: Response,
  next: NextFunction,
): Promise<Response<{ success: boolean }> | void> => {
  try {
    const { project, user } = req;
    const pubsub = new PubSub();
    console.log(
      `Publishing pubsub topic: ${PubSubTopic.EXPORT_DATA}, 
      with projectId: ${project.id}, and admin email: ${user.email}`,
    );
    const data = Buffer.from(
      JSON.stringify({
        projectId: project.id,
        adminEmail: user.email,
      }),
    );
    const messageId = await pubsub.topic(PubSubTopic.EXPORT_DATA).publishMessage({
      data,
    });
    return res.send({ success: true, messageId });
  } catch (err) {
    console.log('Unable to make request to export data:', err.message);
    return next(err);
  }
};
