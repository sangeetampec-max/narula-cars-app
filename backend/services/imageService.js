import fs from 'fs/promises';
import path from 'path';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import cloudinary, { configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import UploadedImage from '../models/UploadedImage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_UPLOAD_DIR = path.resolve(__dirname, '../uploads');

configureCloudinary();

export async function uploadImageBuffer(file, meta = {}) {
  if (isCloudinaryConfigured()) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'narulacars/cars',
          resource_type: 'image',
        },
        (error, result) => {
          if (error) return reject(error);
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            category: meta.category || 'exterior',
          });
        }
      );
      stream.end(file.buffer);
    });
  }

  // Free persistent fallback: store uploaded image inside MongoDB Atlas (survives Render restarts)
  const doc = await UploadedImage.create({
    filename: file.originalname || 'car-photo.jpg',
    contentType: file.mimetype || 'image/jpeg',
    size: file.size || file.buffer.length,
    category: meta.category || 'exterior',
    uploadedBy: meta.uploadedBy || null,
    data: file.buffer,
  });

  return {
    url: `/api/uploads/file/${doc._id}`,
    publicId: `db_${doc._id}`,
    category: doc.category,
  };
}

export async function deleteImageByPublicId(publicId) {
  if (!publicId || publicId === 'fallback' || publicId.startsWith('seed_') || publicId.startsWith('url_')) {
    return;
  }

  if (publicId.startsWith('db_')) {
    const id = publicId.replace(/^db_/, '');
    if (mongoose.isValidObjectId(id)) {
      await UploadedImage.findByIdAndDelete(id).catch(() => {});
    }
    return;
  }

  if (publicId.startsWith('local_')) {
    const filename = publicId.replace(/^local_/, '');
    const safeName = path.basename(filename);
    const filePath = path.join(LOCAL_UPLOAD_DIR, safeName);
    await fs.unlink(filePath).catch(() => {});
    return;
  }

  if (isCloudinaryConfigured()) {
    await cloudinary.uploader.destroy(publicId).catch(() => {});
  }
}
