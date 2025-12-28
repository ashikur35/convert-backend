const nodePandoc = require('node-pandoc');
const { promisify } = require('util');
const path = require('path');

const pandocConvert = promisify(nodePandoc);

class EpubService {
  async convertEpubToPdf(inputPath, outputPath) {
    const PANDOC_PATH = 'C:\\Program Files\\Pandoc\\pandoc.exe';
    try {
      const args = [
        '-f', 'epub',
        '-t', 'pdf',
        '--pdf-engine=xelatex',   // 🔥 IMPORTANT LINE
        '-o', outputPath
      ];

     await pandocConvert(PANDOC_PATH, args);
      return outputPath;
    } catch (error) {
      throw new Error(`EPUB to PDF conversion failed: ${error.message}`);
    }
  }

  async convertPdfToEpub(inputPath, outputPath) {
    try {
      const args = [
        '-f', 'pdf',
        '-t', 'epub',
        '-o', outputPath
      ];

      await pandocConvert(inputPath, args);
      return outputPath;
    } catch (error) {
      throw new Error(`PDF to EPUB conversion failed: ${error.message}`);
    }
  }
}

module.exports = new EpubService();
