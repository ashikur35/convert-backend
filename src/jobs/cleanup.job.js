// src/jobs/cleanup.job.js
const cron = require('node-cron');
const { cleanupOldFiles, getDirectoryStats } = require('../utils/file.utils.js');

let cleanupTask = null;

/**
 * Start cleanup job
 * Runs every hour to delete files older than 5 hours
 */
exports.start = () => {
  if (cleanupTask) {
    console.log('Cleanup job already running');
    return;
  }

  // Run every hour (at minute 0)
  cleanupTask = cron.schedule('0 * * * *', async () => {
    console.log('Running scheduled cleanup job...');
    
    try {
      // Get stats before cleanup
      const statsBefore = await getDirectoryStats();
      console.log(`Before cleanup: ${statsBefore.fileCount} files, ${statsBefore.totalSizeMB} MB`);

      // Cleanup files older than 5 hours
      const result = await cleanupOldFiles(5);

      // Get stats after cleanup
      const statsAfter = await getDirectoryStats();
      console.log(`After cleanup: ${statsAfter.fileCount} files, ${statsAfter.totalSizeMB} MB`);
      
      console.log(`Cleanup summary: ${result.deleted} files deleted, ${result.errors} errors`);
    } catch (error) {
      console.error('Cleanup job failed:', error);
    }
  });

  console.log('Cleanup job scheduled (runs hourly)');

  // Run initial cleanup on startup
  setTimeout(async () => {
    console.log('Running initial cleanup...');
    try {
      await cleanupOldFiles(5);
    } catch (error) {
      console.error('Initial cleanup failed:', error);
    }
  }, 5000); // Wait 5 seconds after startup
};

/**
 * Stop cleanup job
 */
exports.stop = () => {
  if (cleanupTask) {
    cleanupTask.stop();
    cleanupTask = null;
    console.log('Cleanup job stopped');
  }
};

/**
 * Run cleanup manually
 */
exports.runNow = async () => {
  console.log('Running manual cleanup...');
  try {
    const result = await cleanupOldFiles(5);
    console.log(`Manual cleanup complete: ${result.deleted} files deleted`);
    return result;
  } catch (error) {
    console.error('Manual cleanup failed:', error);
    throw error;
  }
};