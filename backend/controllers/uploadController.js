import mongoose from 'mongoose';
import UploadedImage from '../models/UploadedImage.js';
import { deleteImageByPublicId, uploadImageBuffer } from '../services/imageService.js';

export async function uploadCarImages(req, res, next) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one image file to upload.',
      });
    }

    const uploaded = await Promise.all(
      req.files.map((file) =>
        uploadImageBuffer(file, {
          uploadedBy: req.user?._id || null,
          category: req.body?.category || 'exterior',
        })
      )
    );

    res.status(201).json({
      success: true,
      message: `${uploaded.length} image(s) uploaded successfully.`,
      images: uploaded,
    });
  } catch (error) {
    next(error);
  }
}

export async function getUploadedImage(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ success: false, message: 'Image not found.' });
    }
    const img = await UploadedImage.findById(id).lean();
    if (!img) {
      return res.status(404).json({ success: false, message: 'Image not found.' });
    }

    res.set('Content-Type', img.contentType);
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(img.data.buffer ? Buffer.from(img.data.buffer) : img.data);
  } catch (error) {
    next(error);
  }
}

export async function deleteCarImage(req, res, next) {
  try {
    const publicId = decodeURIComponent(req.params.publicId);
    await deleteImageByPublicId(publicId);
    res.status(200).json({
      success: true,
      message: 'Image deleted.',
    });
  } catch (error) {
    next(error);
  }
}
