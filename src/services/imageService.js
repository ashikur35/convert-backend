const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
const { PDFDocument } = require('pdf-lib');
const { fromPath } = require('pdf2pic');
const {Jimp} = require('jimp');

class ImageService {
  async convertImageToPdf(inputPath, outputPath) {
    try {
      // Resolve absolute paths
      const absoluteInputPath = path.resolve(inputPath);
      const absoluteOutputPath = path.resolve(outputPath);
      
      console.log(`Converting image to PDF:`);
      console.log(`  Input: ${absoluteInputPath}`);
      console.log(`  Output: ${absoluteOutputPath}`);
      
      // Check if input file exists
      if (!fsSync.existsSync(absoluteInputPath)) {
        throw new Error(`Input file not found: ${absoluteInputPath}`);
      }
      
      const imageBuffer = await fs.readFile(absoluteInputPath);
      const image = await Jimp.read(imageBuffer);
      const pngBuffer = await image.getBuffer('image/png');

      const pdfDoc = await PDFDocument.create();
      const pngImage = await pdfDoc.embedPng(pngBuffer);
      
      const page = pdfDoc.addPage([pngImage.width, pngImage.height]);
      page.drawImage(pngImage, {
        x: 0,
        y: 0,
        width: pngImage.width,
        height: pngImage.height
      });

      const pdfBytes = await pdfDoc.save();
      await fs.writeFile(absoluteOutputPath, pdfBytes);
      
      console.log(`PDF created successfully: ${absoluteOutputPath}`);
      return absoluteOutputPath;
    } catch (error) {
      console.error('Image to PDF conversion error:', error);
      throw new Error(`Image to PDF conversion failed: ${error.message}`);
    }
  }

  async convertPdfToImage(inputPath, outputPath, format = 'jpg') {
    try {
      const absoluteInputPath = path.resolve(inputPath);
      const absoluteOutputPath = path.resolve(outputPath);
      
      console.log(`Converting PDF to image:`);
      console.log(`  Input: ${absoluteInputPath}`);
      console.log(`  Output: ${absoluteOutputPath}`);
      
      if (!fsSync.existsSync(absoluteInputPath)) {
        throw new Error(`Input file not found: ${absoluteInputPath}`);
      }
      
      const outputDir = path.dirname(absoluteOutputPath);
      const basename = path.basename(absoluteOutputPath, path.extname(absoluteOutputPath));
      
      const options = {
        density: 300,
        saveFilename: basename,
        savePath: outputDir,
        format: format,
        width: 2480,
        height: 3508
      };

      const convert = fromPath(absoluteInputPath, options);
      const result = await convert(1, { responseType: 'image' });
      
      console.log(`Image created successfully: ${result.path}`);
      return result.path;
    } catch (error) {
      console.error('PDF to Image conversion error:', error);
      throw new Error(`PDF to Image conversion failed: ${error.message}`);
    }
  }
}

module.exports = new ImageService();