import { v2 as cloudinary } from 'cloudinary';

const PLACEHOLDERS = new Set(['your_cloud_name', 'your_api_key', 'your_api_secret', '']);

export function isCloudinaryConfigured() {
  const name = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const key = (process.env.CLOUDINARY_API_KEY || '').trim();
  const secret = (process.env.CLOUDINARY_API_SECRET || '').trim();
  return (
    Boolean(name && key && secret) &&
    !PLACEHOLDERS.has(name) &&
    !PLACEHOLDERS.has(key) &&
    !PLACEHOLDERS.has(secret)
  );
}

export function configureCloudinary() {
  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
  }
  return cloudinary;
}

export default cloudinary;
