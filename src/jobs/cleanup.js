const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const conversionQueue = require('../config/queue');
const { cleanupOldFiles } = require('../utils/file.utils');

const OUTPUT_DIR = path.resolve(__dirname, '../../outputs');

// Scheduled cleanup function
async function scheduledCleanup() {
  try {
    console.log('🧹 Running scheduled cleanup...');

    // 1. Cleanup old files (older than 24 hours)
    await cleanupOldFiles(OUTPUT_DIR, 24 * 60 * 60 * 1000);

    // 2. Remove completed jobs older than 24 hours
    const completedJobs = await conversionQueue.getCompleted();
    for (const jobId of completedJobs) {
      const job = await conversionQueue.getJob(jobId);
      if (job) {
        const completedAt = job.finishedOn || Date.now();
        if (Date.now() - completedAt > 24 * 60 * 60 * 1000) {
          await job.remove();
          console.log(`Removed completed job ${job.id} from Redis`);
        }
      }
    }

    // 3. Remove failed jobs older than 48 hours
    const failedJobs = await conversionQueue.getFailed();
    for (const jobId of failedJobs) {
      const job = await conversionQueue.getJob(jobId);
      if (job) {
        const failedAt = job.finishedOn || Date.now();
        if (Date.now() - failedAt > 48 * 60 * 60 * 1000) {
          await job.remove();
          console.log(`Removed failed job ${job.id} from Redis`);
        }
      }
    }

    console.log('✅ Scheduled cleanup complete!');
  } catch (error) {
    console.error('Cleanup error:', error);
  }
}

// Run every hour
setInterval(scheduledCleanup, 60 * 60 * 1000);

// Optional: run immediately on server start
scheduledCleanup();
