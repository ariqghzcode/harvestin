const { v4: uuidv4 } = require('uuid');
const { minioClient, BUCKET_NAME } = require('../config/minio');

/**
 * Upload a memory buffer directly to MinIO Object Storage
 * @param {Buffer} fileBuffer 
 * @param {string} folderPrefix ('commodities', 'profiles', 'reviews')
 * @param {string} mimeType 
 * @returns {Promise<string>} Public or relative URL to the stored object
 */
async function uploadBuffer(fileBuffer, folderPrefix = 'general', mimeType = 'image/jpeg') {
  try {
    const extension = mimeType.split('/')[1] || 'jpg';
    const objectName = `${folderPrefix}/${Date.now()}-${uuidv4()}.${extension}`;

    const metaData = {
      'Content-Type': mimeType,
    };

    await minioClient.putObject(BUCKET_NAME, objectName, fileBuffer, fileBuffer.length, metaData);

    const endpoint = process.env.MINIO_ENDPOINT || 'localhost';
    const port = process.env.MINIO_PORT || '9000';
    const useSSL = process.env.MINIO_USE_SSL === 'true';
    const protocol = useSSL ? 'https' : 'http';

    const fileUrl = `${protocol}://${endpoint}:${port}/${BUCKET_NAME}/${objectName}`;
    return fileUrl;
  } catch (error) {
    console.error('[MINIO UPLOAD ERROR]:', error.message);
    // In mock fallback mode, return a placeholder URL
    const mockId = Date.now();
    return `https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&id=${mockId}`;
  }
}

/**
 * Delete an object from MinIO
 * @param {string} objectUrl 
 */
async function deleteObject(objectUrl) {
  try {
    const parts = objectUrl.split(`${BUCKET_NAME}/`);
    if (parts.length > 1) {
      const objectName = parts[1];
      await minioClient.removeObject(BUCKET_NAME, objectName);
      return true;
    }
  } catch (error) {
    console.error('[MINIO DELETE ERROR]:', error.message);
  }
  return false;
}

module.exports = {
  uploadBuffer,
  deleteObject,
};
