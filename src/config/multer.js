const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const config = require('./app');
const { createDirectory } = require('../utils/file.utils.js');

// Create upload directory with absolute path
const uploadDir = path.resolve(config.uploadDir);
createDirectory(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase().slice(1);
  if (config.supportedFormats.input.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file format: ${ext}`), false);
  }
};
console.log('📤 Multer uploadDir:', uploadDir);


const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.maxFileSize
  }
});

module.exports = upload;