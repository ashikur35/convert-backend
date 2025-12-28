const express = require('express');

const router = express.Router();
const upload = require('../config/multer');
const conversionController = require('../controllers/conversionController');

router.post('/convert', upload.single('file'), conversionController.convert);
router.get('/status/:jobId', conversionController.getStatus);
router.get('/download/:jobId', conversionController.download);
router.get('/formats', conversionController.getSupportedFormats);

module.exports = router;

