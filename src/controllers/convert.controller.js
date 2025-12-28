
const imageService = require('../services/image.service');
const { validateConversionParams } = require('../utils/validator.util');

/**
 * Convert image to specified format
 */
exports.convertImage = async (req, res, next) => {
  try {
    // Check if file exists
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided',
      });
    }

    // Extract and validate parameters
    const { format, quality, width, height } = req.query;
    
    const validation = validateConversionParams({ format, quality, width, height });
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    // Convert image
    const result = await imageService.convertImage(
      req.file.buffer,
      {
        format: validation.params.format,
        quality: validation.params.quality,
        width: validation.params.width,
        height: validation.params.height,
        originalName: req.file.originalname,
      }
    );

    // Construct download URL
    const downloadUrl = `${req.protocol}://${req.get('host')}/output/${result.filename}`;

    // Success response
    res.status(200).json({
      success: true,
      message: 'Image converted successfully',
      data: {
        originalName: req.file.originalname,
        originalSize: req.file.size,
        originalFormat: req.file.mimetype,
        convertedFormat: result.format,
        convertedSize: result.size,
        width: result.width,
        height: result.height,
        filename: result.filename,
        downloadUrl: downloadUrl,
        expiresAt: result.expiresAt,
      },
    });

  } catch (error) {
    console.error('Conversion error:', error);
    next(error);
  }
};

/**
 * Get supported formats
 */
exports.getSupportedFormats = (req, res) => {
  const formats = {
    input: [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/gif',
      'image/webp',
      'image/bmp',
      'image/tiff',
      'image/svg',
      'image/avif',
      'image/heic',
      'image/heif',
    ],
    output: [
      { format: 'jpeg', extension: 'jpg', description: 'JPEG - Good compression, lossy' },
      { format: 'png', extension: 'png', description: 'PNG - Lossless, supports transparency' },
      { format: 'webp', extension: 'webp', description: 'WebP - Modern format, excellent compression' },
      { format: 'avif', extension: 'avif', description: 'AVIF - Next-gen format, best compression' },
      { format: 'gif', extension: 'gif', description: 'GIF - Supports animation' },
      { format: 'tiff', extension: 'tiff', description: 'TIFF - High quality, large files' },
      { format: 'bmp', extension: 'bmp', description: 'BMP - Uncompressed bitmap' },
    ],
  };

  res.status(200).json({
    success: true,
    data: formats,
  });
};