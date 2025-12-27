import multer from 'multer';
import path from 'path';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from './errorHandler.js';

// Configure storage
const storage = multer.memoryStorage();

// File filter
const fileFilter = (req, file, cb) => {
  // Check file type
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new AppError('Only image files are allowed!', 400), false);
  }
};

// Multer configuration
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB
    files: 5 // Maximum 5 files
  }
});

// Upload middleware for single file
export const uploadSingle = (fieldName = 'image') => {
  return upload.single(fieldName);
};

// Upload middleware for multiple files
export const uploadMultiple = (fieldName = 'images', maxCount = 5) => {
  return upload.array(fieldName, maxCount);
};

// Upload middleware for mixed fields
export const uploadFields = (fields) => {
  return upload.fields(fields);
};

// Image processing middleware
export const processImage = async (req, res, next) => {
  try {
    if (!req.file && !req.files) {
      return next();
    }

    if (req.file) {
      // Process single file
      const processedImage = await processSingleImage(req.file);
      req.file = processedImage;
    } else if (req.files) {
      // Process multiple files
      const processedFiles = [];
      
      for (const file of req.files) {
        const processedImage = await processSingleImage(file);
        processedFiles.push(processedImage);
      }
      
      req.files = processedFiles;
    }

    next();
  } catch (error) {
    next(error);
  }
};

// Process single image
const processSingleImage = async (file) => {
  try {
    // Generate unique filename
    const filename = `${uuidv4()}.jpeg`;
    
    // Process image with Sharp
    const processedBuffer = await sharp(file.buffer)
      .resize(800, 800, {
        fit: 'inside',
        withoutEnlargement: true
      })
      .jpeg({ quality: 90 })
      .toBuffer();

    // Update file object
    file.buffer = processedBuffer;
    file.filename = filename;
    file.originalname = filename;
    file.mimetype = 'image/jpeg';
    file.size = processedBuffer.length;

    return file;
  } catch (error) {
    throw new AppError('Image processing failed', 500);
  }
};

// Product image upload middleware
export const uploadProductImages = uploadMultiple('images', 5);

// User avatar upload middleware
export const uploadAvatar = uploadSingle('avatar');

// Category image upload middleware
export const uploadCategoryImage = uploadSingle('image');

// Cloudinary upload configuration (if using Cloudinary)
export const uploadToCloudinary = async (file, folder = 'ecommerce') => {
  try {
    const cloudinary = await import('cloudinary').then(c => c.v2);
    
    // Configure Cloudinary
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET
    });

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: folder,
          resource_type: 'image',
          transformation: [
            { width: 800, height: 800, crop: 'limit' },
            { quality: 'auto' },
            { format: 'auto' }
          ]
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(file.buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      size: result.bytes
    };
  } catch (error) {
    throw new AppError('Failed to upload image to cloud storage', 500);
  }
};

// Local file upload (for development)
export const uploadToLocal = async (file, folder = 'uploads') => {
  try {
    const fs = await import('fs');
    const path = await import('path');
    
    // Create directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), folder);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Save file
    const filePath = path.join(uploadDir, file.filename);
    fs.writeFileSync(filePath, file.buffer);

    return {
      url: `/${folder}/${file.filename}`,
      path: filePath,
      filename: file.filename,
      size: file.size
    };
  } catch (error) {
    throw new AppError('Failed to save file locally', 500);
  }
};

// Delete file from local storage
export const deleteLocalFile = async (filePath) => {
  try {
    const fs = await import('fs');
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error('Error deleting file:', error);
  }
};

// Delete file from Cloudinary
export const deleteCloudinaryFile = async (publicId) => {
  try {
    const cloudinary = await import('cloudinary').then(c => c.v2);
    
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET
    });

    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Error deleting file from Cloudinary:', error);
  }
};

// File validation middleware
export const validateFileUpload = (req, res, next) => {
  if (!req.file && !req.files) {
    return res.status(400).json({
      success: false,
      message: 'No files uploaded'
    });
  }

  // Check file size
  const maxSize = parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024;
  
  if (req.file && req.file.size > maxSize) {
    return res.status(400).json({
      success: false,
      message: 'File size exceeds maximum allowed size'
    });
  }

  if (req.files) {
    for (const file of req.files) {
      if (file.size > maxSize) {
        return res.status(400).json({
          success: false,
          message: 'One or more files exceed maximum allowed size'
        });
      }
    }
  }

  next();
};

// Error handler for multer errors
export const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size allowed is 5MB.'
      });
    }
    
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum 5 files allowed.'
      });
    }
    
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected file field.'
      });
    }
  }
  
  next(error);
};
