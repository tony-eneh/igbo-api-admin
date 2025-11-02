import * as AWS from '@aws-sdk/client-s3';
import { AWS_ACCESS_KEY, AWS_BUCKET, AWS_REGION, AWS_SECRET_ACCESS_KEY } from 'src/backend/config';

const bucket = AWS_BUCKET;
const region = AWS_REGION;

const baseParams = {
  Bucket: bucket,
};

const initializeAPI = (
  mediaPath: string,
  access_key?: string,
  secret_key?: string,
  awsRegion?: string,
  awsBucket?: string,
): {
  bucket: string;
  uriPath: string;
  dummyUriPath: string;
  mediaPath: string;
  baseParams: {
    Bucket: string;
    [key: string]: string;
  };
  s3: AWS.S3;
} => {
  let s3 = new AWS.S3({
    credentials: {
      accessKeyId: AWS_ACCESS_KEY,
      secretAccessKey: AWS_SECRET_ACCESS_KEY,
    },
    region,
  });

  if (access_key) {
    // If self-hosted, re-initialize s3 with new config options
    baseParams.Bucket = awsBucket;
    s3 = new AWS.S3({
      credentials: {
        accessKeyId: access_key,
        secretAccessKey: secret_key,
      },
      region: awsRegion || region,
    });
  }
  if (!mediaPath) {
    throw new Error('Media Path is required');
  }
  const uriPath = `https://${awsBucket || bucket}.s3.${awsRegion || region}.amazonaws.com/${mediaPath}`;
  const dummyUriPath = `https://igbo-api-test-local.com/${mediaPath}/`;

  return {
    bucket,
    uriPath,
    dummyUriPath,
    mediaPath,
    baseParams,
    s3,
  };
};

export default initializeAPI;
