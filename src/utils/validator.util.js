exports.validateConversionParams = (params) => {
  const { format, quality, width, height } = params;

  // Supported formats
  const supportedFormats = ['jpeg', 'jpg', 'png', 'webp', 'avif', 'gif', 'tiff', 'bmp'];

  // Validate format (required)
  if (!format) {
    return {
      valid: false,
      message: 'Format parameter is required. Supported formats: ' + supportedFormats.join(', '),
    };
  }

  const normalizedFormat = format.toLowerCase();
  if (!supportedFormats.includes(normalizedFormat)) {
    return {
      valid: false,
      message: `Invalid format '${format}'. Supported formats: ${supportedFormats.join(', ')}`,
    };
  }

  // Validate quality (optional, 1-100)
  let validatedQuality = null;
  if (quality !== undefined && quality !== null && quality !== '') {
    const qualityNum = parseInt(quality, 10);
    
    if (isNaN(qualityNum)) {
      return {
        valid: false,
        message: 'Quality must be a number between 1 and 100',
      };
    }

    if (qualityNum < 1 || qualityNum > 100) {
      return {
        valid: false,
        message: 'Quality must be between 1 and 100',
      };
    }

    validatedQuality = qualityNum;
  }

  // Validate width (optional, positive integer)
  let validatedWidth = null;
  if (width !== undefined && width !== null && width !== '') {
    const widthNum = parseInt(width, 10);
    
    if (isNaN(widthNum) || widthNum <= 0) {
      return {
        valid: false,
        message: 'Width must be a positive integer',
      };
    }

    if (widthNum > 10000) {
      return {
        valid: false,
        message: 'Width cannot exceed 10000 pixels',
      };
    }

    validatedWidth = widthNum;
  }

  // Validate height (optional, positive integer)
  let validatedHeight = null;
  if (height !== undefined && height !== null && height !== '') {
    const heightNum = parseInt(height, 10);
    
    if (isNaN(heightNum) || heightNum <= 0) {
      return {
        valid: false,
        message: 'Height must be a positive integer',
      };
    }

    if (heightNum > 10000) {
      return {
        valid: false,
        message: 'Height cannot exceed 10000 pixels',
      };
    }

    validatedHeight = heightNum;
  }

  // Return validated parameters
  return {
    valid: true,
    params: {
      format: normalizedFormat,
      quality: validatedQuality,
      width: validatedWidth,
      height: validatedHeight,
    },
  };
};

/**
 * Sanitize filename to prevent path traversal
 */
exports.sanitizeFilename = (filename) => {
  // Remove any directory paths
  const basename = filename.replace(/^.*[\\\/]/, '');
  
  // Remove any non-alphanumeric characters except dots, hyphens, and underscores
  const sanitized = basename.replace(/[^a-zA-Z0-9._-]/g, '_');
  
  // Limit length
  return sanitized.substring(0, 200);
};