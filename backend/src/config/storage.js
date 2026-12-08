const fs = require('fs');
const path = require('path');
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const uploadDir = path.resolve(process.env.UPLOAD_DIR || 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
let s3;
async function saveUpload(file) {
  if (process.env.STORAGE_DRIVER === 's3') {
    if (!process.env.AWS_S3_BUCKET) throw new Error('AWS_S3_BUCKET is required for S3 storage');
    s3 ||= new S3Client({ region: process.env.AWS_REGION || 'ap-south-1' });
    const key = `reports/${Date.now()}-${file.filename}`;
    await s3.send(new PutObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key, Body: fs.createReadStream(file.path), ContentType: file.mimetype }));
    const command = new GetObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key });
    const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
    fs.unlink(file.path, () => {});
    return { url, storageKey: key };
  }
  return { url: `/uploads/${file.filename}`, storageKey: file.filename };
}
module.exports = { uploadDir, saveUpload };
