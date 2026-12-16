import mongoose from 'mongoose';

const uploadedImageSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      trim: true,
      default: 'car-photo.jpg',
    },
    contentType: {
      type: String,
      required: true,
      enum: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
    },
    size: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      enum: ['exterior', 'interior', 'other'],
      default: 'exterior',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    data: {
      type: Buffer,
      required: true,
    },
  },
  { timestamps: true }
);

const UploadedImage = mongoose.model('UploadedImage', uploadedImageSchema);
export default UploadedImage;
