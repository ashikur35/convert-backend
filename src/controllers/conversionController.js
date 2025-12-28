const path = require('path');
const conversionQueue = require('../config/queue');
const { AppError, asyncHandler } = require('../utils/errorHandler');
const { validateConversion } = require('../utils/validators');
const { getFileExtension, generateOutputPath, fileExists } = require('../utils/file.utils.js');

class ConversionController {
  convert = asyncHandler(async (req, res, next) => {
    if (!req.file) {
      return next(new AppError('No file uploaded', 400));
    }

    const { format: toFormat } = req.body;

    if (!toFormat) {
      return next(new AppError('Target format is required', 400));
    }

    const fromFormat = getFileExtension(req.file.filename);
    const validation = validateConversion(fromFormat, toFormat);

    if (!validation.valid) {
      return next(new AppError(validation.message, 400));
    }

    // Use absolute paths
    const inputPath = path.resolve(req.file.path);
    const outputPath = generateOutputPath(inputPath, toFormat);

    console.log('Conversion request:');
    console.log(`  File: ${req.file.originalname}`);
    console.log(`  From: ${fromFormat}`);
    console.log(`  To: ${toFormat}`);
    console.log(`  Input path: ${inputPath}`);
    console.log(`  Output path: ${outputPath}`);
    console.log(`  File exists: ${fileExists(inputPath)}`);

    const job = await conversionQueue.add({
      inputPath,
      outputPath,
      fromFormat,
      toFormat
    });
    res.status(202).json({
      status: 'success',
      message: 'Conversion job queued',
      data: {
        jobId: job.id,
        fromFormat,
        toFormat,
        originalFilename: req.file.originalname
      }
    });
    console.log('📥 req.file.path:', req.file.path);
console.log('📥 resolved inputPath:', inputPath);

  });

  getStatus = asyncHandler(async (req, res, next) => {
    const { jobId } = req.params;
    const job = await conversionQueue.getJob(jobId);

    if (!job) {
      return next(new AppError('Job not found', 404));
    }

    const state = await job.getState();
    const progress = job.progress();
    const result = job.returnvalue;
    const failedReason = job.failedReason;

    res.status(200).json({
      status: 'success',
      data: {
        jobId: job.id,
        state,
        progress,
        result,
        ...(failedReason && { failedReason })
      }
    });
  });

  download = asyncHandler(async (req, res, next) => {
    const { jobId } = req.params;
    const job = await conversionQueue.getJob(jobId);

    if (!job) {
      return next(new AppError('Job not found', 404));
    }

    const state = await job.getState();

    if (state !== 'completed') {
      return next(new AppError(`Job is ${state}`, 400));
    }

    const { outputPath } = job.returnvalue;
    
    // Check if file exists
    if (!fileExists(outputPath)) {
      return next(new AppError('Converted file not found', 404));
    }
    
    res.download(outputPath);
  });

  getSupportedFormats = asyncHandler(async (req, res) => {
    const config = require('../config/app');
    
    res.status(200).json({
      status: 'success',
      data: {
        supportedConversions: {
          'doc': ['pdf'],
          'pdf': ['doc', 'epub', 'jpg', 'jpeg', 'png'],
          'epub': ['pdf'],
          'jpg': ['pdf'],
          'jpeg': ['pdf'],
          'png': ['pdf'],
          'heic': ['pdf', 'jpg', 'jpeg', 'png']
        }
      }
    });
  });
}

module.exports = new ConversionController();
