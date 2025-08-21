
import { Storage, Bucket } from '@google-cloud/storage';
import { env } from '../env';

let storage: Storage | undefined = undefined;

// Use GOOGLE_SERVICE_KEY from validated env
if (env.GOOGLE_SERVICE_KEY) {
  try {
    const serviceAccount = JSON.parse(env.GOOGLE_SERVICE_KEY);
    storage = new Storage({
      credentials: serviceAccount,
      projectId: env.FIREBASE_PROJECT_ID || serviceAccount.project_id,
    });
    console.log('Google Cloud Storage initialized with GOOGLE_SERVICE_KEY env variable', {
      environment: env.NODE_ENV || 'development',
      projectId: env.FIREBASE_PROJECT_ID || serviceAccount.project_id
    });
  } catch (error: any) {
    console.log('Failed to parse GOOGLE_SERVICE_KEY env variable', { error: error.message });
    throw new Error('Google Cloud Storage configuration failed');
  }
}

const bucketName = env.FIREBASE_STORAGE_BUCKET || 'internship-2025-2-e5d4b.firebasestorage.app';

if (!storage) {
  throw new Error('Google Cloud Storage is not configured. Please set the GOOGLE_SERVICE_KEY environment variable.');
}

const bucket: Bucket = storage.bucket(bucketName);

console.log('Google Cloud Storage bucket initialized', {
  bucketName,
  projectId: env.FIREBASE_PROJECT_ID || 'internship-2025-2-e5d4b'
});

export const uploadFileAndGetUrl = async (
  fileObject: { name: string; buffer: Buffer; type: string },
  folder = 'profile-pics'
): Promise<string> => {
  return new Promise((resolve, reject) => {
    console.log('Attempting file upload', {
      fileName: fileObject.name,
      fileSize: fileObject.buffer.length,
      folder
    });

    // Use a unique filename (timestamp + original name)
    const uniqueFileName = `${folder}/${Date.now()}-${fileObject.name}`;
    const blob = bucket.file(uniqueFileName);

    const blobStream = blob.createWriteStream({
      resumable: false,
      metadata: {
        contentType: fileObject.type,
      },
    });

    blobStream.on('error', (err: Error) => {
      console.log('File upload error', { error: err.message, fileName: fileObject.name });
      reject(err);
    });

    blobStream.on('finish', async () => {
      try {
        console.log('File uploaded successfully', { fileName: uniqueFileName });
        await blob.makePublic();
        const publicUrl = `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(uniqueFileName)}?alt=media`;
        console.log('Public URL generated', { url: publicUrl });
        resolve(publicUrl);
      } catch (error: any) {
        console.log('Error making file public or generating URL', { error: error.message });
        reject(error);
      }
    });

    blobStream.end(fileObject.buffer);
  });
};

export { bucket };
