const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
const convert = require('heic-convert');

class HeicService {
  async convertHeicToFormat(inputPath, outputPath, format = 'JPEG') {
    try {
      const absoluteInputPath = path.resolve(inputPath);
      const absoluteOutputPath = path.resolve(outputPath);
      
      console.log(`Converting HEIC to ${format}:`);
      console.log(`  Input: ${absoluteInputPath}`);
      console.log(`  Output: ${absoluteOutputPath}`);
      
      if (!fsSync.existsSync(absoluteInputPath)) {
        throw new Error(`Input file not found: ${absoluteInputPath}`);
      }
      
      const inputBuffer = await fs.readFile(absoluteInputPath);
      
      const outputBuffer = await convert({
        buffer: inputBuffer,
        format: format,
        quality: 0.9
      });

      await fs.writeFile(absoluteOutputPath, outputBuffer);
      
      console.log(`${format} created successfully`);
      return absoluteOutputPath;
    } catch (error) {
      console.error('HEIC conversion error:', error);
      throw new Error(`HEIC conversion failed: ${error.message}`);
    }
  }
}

module.exports = new HeicService();