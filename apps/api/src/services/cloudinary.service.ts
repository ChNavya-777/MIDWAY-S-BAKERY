import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Uploads a base64 encoded image or an image buffer to Cloudinary.
 * @param file The image file path, base64 string, or buffer.
 * @param folder The folder in Cloudinary to upload the image to.
 * @returns The secure URL of the uploaded image.
 */
export const uploadImage = async (file: string, folder: string = 'midways'): Promise<string> => {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder: folder,
      resource_type: 'auto'
    });
    return result.secure_url;
  } catch (error) {
    console.error('Cloudinary upload failed:', error);
    throw new Error('Image upload failed');
  }
};

/**
 * Deletes an image from Cloudinary using its public ID.
 * @param publicId The Cloudinary public ID of the image.
 */
export const deleteImage = async (publicId: string): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Cloudinary delete failed:', error);
    throw new Error('Image deletion failed');
  }
};
