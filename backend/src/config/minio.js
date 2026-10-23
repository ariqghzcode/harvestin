const Minio = require('minio');
require('dotenv').config();

const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT || 'localhost',
  port: parseInt(process.env.MINIO_PORT || '9000', 10),
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
  secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
});

const BUCKET_NAME = process.env.MINIO_BUCKET_NAME || 'harvestin-media';

async function initMinioBucket() {
  try {
    const bucketExists = await minioClient.bucketExists(BUCKET_NAME);
    if (!bucketExists) {
      await minioClient.makeBucket(BUCKET_NAME, 'us-east-1');
      console.log(`[MINIO] Bucket '${BUCKET_NAME}' created successfully.`);

      // Set public read policy for uploaded commodity photos and review proofs
      const readOnlyPolicy = {
        Version: '2012-10-17',
        Statement: [
          {
            Sid: 'PublicRead',
            Effect: 'Allow',
            Principal: '*',
            Action: ['s3:GetObject'],
            Resource: [`arn:aws:s3:::${BUCKET_NAME}/*`],
          },
        ],
      };
      await minioClient.setBucketPolicy(BUCKET_NAME, JSON.stringify(readOnlyPolicy));
      console.log(`[MINIO] Bucket '${BUCKET_NAME}' policy set to public read.`);
    } else {
      console.log(`[MINIO] Bucket '${BUCKET_NAME}' already exists.`);
    }
    return true;
  } catch (error) {
    console.warn('[MINIO] Warning connecting to MinIO server (operating in mock fallback mode if MinIO not running):', error.message);
    return false;
  }
}

module.exports = {
  minioClient,
  BUCKET_NAME,
  initMinioBucket,
};
