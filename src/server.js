// src/server.js
require('dotenv').config();
const app = require('./app');
const cleanupJob = require('./jobs/cleanup.job');

const PORT = process.env.PORT || 3000;

// pdf conversion server start
const config = require('./config/app');
const conversionRoutes = require('./routes/conversionRoutes');
const { errorHandler } = require('./utils/errorHandler');
const { createDirectory, cleanupOldFiles } = require('./utils/file.utils.js');
const conversionQueue = require('./config/queue');
const conversionJob = require('./jobs/conversionJob');

// // Rate limiting
// const limiter = rateLimit({
//   windowMs: config.rateLimit.windowMs,
//   max: config.rateLimit.max,
//   message: 'Too many requests, please try again later.'
// });
// app.use('/api/', limiter);

// Create necessary directories
createDirectory(config.uploadDir);
createDirectory(config.outputDir);

// Routes
app.use('/api/conversion', conversionRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// // 404 handler
// app.all('*', (req, res) => {
//   res.status(404).json({
//     status: 'fail',
//     message: `Can't find ${req.originalUrl} on this server`
//   });
// });

// Global error handler
app.use(errorHandler);

// Queue processor
conversionQueue.process(async (job) => {
  return await conversionJob.process(job);
});

// Cleanup old files every hour
// Run every 1 hour
setInterval(() => {
  cleanupOldFiles(config.uploadDir, 2 * 60 * 60 * 1000); // uploads → 2 hours
  cleanupOldFiles(config.outputDir, 6 * 60 * 60 * 1000); // output → 6 hours
}, 60 * 60 * 1000);
// Start cleanup job
  cleanupJob.start();
  console.log('🧹 Cleanup job started');

// pdf conversion end

// 404 handler
// app.use((req, res) => {
//   res.status(404).json({
//     success: false,
//     message: 'Route not found',
//   });
// });

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, closing server...');
  cleanupJob.stop();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, closing server...');
  cleanupJob.stop();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});