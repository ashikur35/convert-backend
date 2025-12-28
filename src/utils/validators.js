const config = require('../config/app');

const validateConversion = (fromFormat, toFormat) => {
  const validConversions = {
    docx: ['pdf'],
    pdf: ['docx', 'epub', 'jpg', 'jpeg', 'png'],
    epub: ['pdf'],
    jpg: ['pdf'],
    jpeg: ['pdf'],
    png: ['pdf'],
    heic: ['pdf', 'jpg', 'jpeg', 'png']
  };

  if (!validConversions[fromFormat]) {
    return {
      valid: false,
      message: `Unsupported input format: ${fromFormat}`
    };
  }

  if (!validConversions[fromFormat].includes(toFormat)) {
    return {
      valid: false,
      message: `Cannot convert from ${fromFormat} to ${toFormat}`
    };
  }

  return { valid: true };
};

const sanitizeInput = (input) => {
  if (typeof input !== 'string') return '';
  return input.replace(/[^a-zA-Z0-9-_]/g, '');
};

module.exports = {
  validateConversion,
  sanitizeInput
};
