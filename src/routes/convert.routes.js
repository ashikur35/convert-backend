// src/routes/convert.routes.js
const express = require('express');
const router = express.Router();
const handleUpload = require('../config/multer.config');
const convertController = require('../controllers/convert.controller');

/**
 * @route   POST /api/convert
 * @desc    Convert image to specified format
 * @access  Public
 * @params  {File} image - Image file to convert
 * @query   {String} format - Target format (jpg, png, webp, gif, avif, tiff, bmp)
 * @query   {Number} quality - Quality 1-100 (optional)
 * @query   {Number} width - Resize width (optional)
 * @query   {Number} height - Resize height (optional)
 */
router.post('/', handleUpload, convertController.convertImage);

/**
 * @route   GET /api/convert/formats
 * @desc    Get supported formats
 * @access  Public
 */
router.get('/formats', convertController.getSupportedFormats);

module.exports = router;