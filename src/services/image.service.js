const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');
const { getOutputPath } = require('../utils/file.utils.js');

/**
 * Convert image using Sharp
 */
exports.convertImage = async (buffer, options) => {
  try {
    const { format, quality, width, height, originalName } = options;

    // Initialize Sharp instance
    let image = sharp(buffer);

    // Get original metadata
    const metadata = await image.metadata();

    // Resize if dimensions provided
    if (width || height) {
      image = image.resize(width, height, {
        fit: 'inside', // Maintain aspect ratio
        withoutEnlargement: true, // Don't enlarge if smaller
      });
    }

    // Convert to target format with quality
    const formatOptions = getFormatOptions(format, quality);
    image = image.toFormat(format, formatOptions);

    // Generate unique filename
    const filename = generateFilename(originalName, format);
    const outputPath = getOutputPath(filename);

    // Save to disk
    const info = await image.toFile(outputPath);

    // Get file size
    const stats = await fs.stat(outputPath);

    // Calculate expiration (5 hours from now)
    const expiresAt = new Date(Date.now() + 5 * 60 * 60 * 1000);

    return {
      filename,
      format,
      size: stats.size,
      width: info.width,
      height: info.height,
      expiresAt: expiresAt.toISOString(),
    };

  } catch (error) {
    console.error('Image conversion error:', error);
    throw new Error(`Image conversion failed: ${error.message}`);
  }
};

/**
 * Get format-specific options
 */
function getFormatOptions(format, quality) {
  const options = {};

  switch (format) {
    case 'jpeg':
    case 'jpg':
      options.quality = quality || 80;
      options.mozjpeg = true; // Use mozjpeg for better compression
      break;

    case 'png':
      options.quality = quality || 90;
      options.compressionLevel = 9;
      options.adaptiveFiltering = true;
      break;

    case 'webp':
      options.quality = quality || 80;
      options.effort = 4; // Compression effort (0-6)
      break;

    case 'avif':
      options.quality = quality || 50; // AVIF quality is more aggressive
      options.effort = 4; // Compression effort (0-9)
      break;

    case 'tiff':
      options.quality = quality || 90;
      options.compression = 'lzw';
      break;

    case 'gif':
      options.effort = 7; // GIF quantization effort (1-10)
      break;

    case 'bmp':
      // BMP doesn't have quality settings
      break;

    default:
      options.quality = quality || 80;
  }

  return options;
}

/**
 * Generate unique filename
 */
function generateFilename(originalName, format) {
  const timestamp = Date.now();
  const randomStr = crypto.randomBytes(8).toString('hex');
  const baseName = path.parse(originalName).name.replace(/[^a-zA-Z0-9]/g, '_');
  
  // Map format to file extension
  const extensionMap = {
    jpeg: 'jpg',
    jpg: 'jpg',
    png: 'png',
    webp: 'webp',
    avif: 'avif',
    gif: 'gif',
    tiff: 'tiff',
    bmp: 'bmp',
  };

  const extension = extensionMap[format] || format;
  
  return `${baseName}_${timestamp}_${randomStr}.${extension}`;
}