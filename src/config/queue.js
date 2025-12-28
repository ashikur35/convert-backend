const Queue = require('bull');
const config = require('./app');

const conversionQueue = new Queue('conversion', {
  redis: {
    host: '127.0.0.1',
    port: 6379
  },
  defaultJobOptions: {
    attempts: 15,
    backoff: {
      type: 'exponential',
      delay: 2000
    },
    removeOnComplete: false,
    removeOnFail: false
  }
});

conversionQueue.on('error', (error) => {
  console.error('Queue error:', error);
});

conversionQueue.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed:`, err);
});

module.exports = conversionQueue;