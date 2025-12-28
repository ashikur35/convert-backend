const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const { v4: uuidv4 } = require('uuid');
/**
 * Get absolute output directory
 */
const getOutputDir = () => {
  return path.join(__dirname, '../../output');
};

/**
 * Ensure directory exists
 */
const ensureDirectory = (dirPath) => {
  const absolutePath = path.resolve(dirPath);
  if (!fsSync.existsSync(absolutePath)) {
    fsSync.mkdirSync(absolutePath, { recursive: true });
  }
  return absolutePath;
};
/**
 * Get full output file path (used by controllers)
 */
const getOutputPath = (filename) => {
  ensureDirectory(getOutputDir());
  return path.join(getOutputDir(), filename);
};

/**
 * Create directory (used by controllers)
 */
const createDirectory = (dirPath) => {
  return ensureDirectory(dirPath);
};

/**
 * Delete file safely
 */
const deleteFile = async (filePath) => {
  try {
    const absolutePath = path.resolve(filePath);
    if (fsSync.existsSync(absolutePath)) {
      await fs.unlink(absolutePath);
      console.log(`Deleted file: ${absolutePath}`);
    }
  } catch (error) {
    console.error(`Error deleting file ${filePath}:`, error.message);
  }
};

/**
 * Get file extension (without dot)
 */
const getFileExtension = (filename) => {
  return path.extname(filename).toLowerCase().slice(1);
};

/**
 * Generate unique output path using UUID
 */
const generateOutputPath = (inputPath, outputExt) => {
  const config = require('../config/app');
  const outputDir = ensureDirectory(config.outputDir);

  const baseName = path.basename(inputPath, path.extname(inputPath));
  return path.join(outputDir, `${baseName}_${uuidv4()}.${outputExt}`);
};

/**
 * Cleanup old files
 * - Works for BOTH usages
 */
const cleanupOldFiles = async (directoryOrHours = 5, maxAgeMs) => {
  try {
    // Case 1: cleanupOldFiles(hours)
    if (typeof directoryOrHours === 'number') {
      const outputDir = getOutputDir();
      ensureDirectory(outputDir);

      const maxAge = directoryOrHours * 60 * 60 * 1000;
      const files = await fs.readdir(outputDir);
      const now = Date.now();

      let deleted = 0;
      let errors = 0;

      for (const file of files) {
        try {
          const filePath = path.join(outputDir, file);
          const stats = await fs.stat(filePath);

          if (now - stats.mtimeMs > maxAge) {
            await fs.unlink(filePath);
            deleted++;
          }
        } catch {
          errors++;
        }
      }

      console.log(`Cleanup complete: ${deleted} files deleted, ${errors} errors`);
      return { deleted, errors };
    }

    // Case 2: cleanupOldFiles(directory, maxAgeMs)
    const directory = directoryOrHours;
    const absoluteDir = path.resolve(directory);
    if (!fsSync.existsSync(absoluteDir)) return;

    const files = await fs.readdir(absoluteDir);
    const now = Date.now();

    for (const file of files) {
      const filePath = path.join(absoluteDir, file);
      const stats = await fs.stat(filePath);

      if (now - stats.mtimeMs > maxAgeMs) {
        await deleteFile(filePath);
      }
    }
  } catch (error) {
    console.error('Cleanup error:', error.message);
  }
};

/**
 * Get directory stats
 */
const getDirectoryStats = async () => {
  try {
    const outputDir = getOutputDir();
    ensureDirectory(outputDir);

    const files = await fs.readdir(outputDir);
    let totalSize = 0;
    let fileCount = 0;

    for (const file of files) {
      const filePath = path.join(outputDir, file);
      const stats = await fs.stat(filePath);

      if (stats.isFile()) {
        totalSize += stats.size;
        fileCount++;
      }
    }

    return {
      fileCount,
      totalSize,
      totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
    };
  } catch (error) {
    console.error('Error getting directory stats:', error.message);
    throw error;
  }
};

/**
 * Check if file exists
 */
const fileExists = (filePath) => {
  return fsSync.existsSync(path.resolve(filePath));
};

module.exports = {
  getOutputPath,
  createDirectory,
  deleteFile,
  getFileExtension,
  generateOutputPath,
  cleanupOldFiles,
  getDirectoryStats,
  fileExists,
};
