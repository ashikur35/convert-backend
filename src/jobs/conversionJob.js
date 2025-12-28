const path = require("path");
const fs = require('fs');

const docxService = require("../services/docxService");
const epubService = require("../services/epubService");
const imageService = require("../services/imageService");
const heicService = require("../services/heicService");
const { deleteFile, fileExists } = require("../utils/file.utils.js");

class ConversionJob {
  async process(job) {
    const inputPath = path.resolve(job.data.inputPath);
    const outputPath = path.resolve(job.data.outputPath);
    const { fromFormat, toFormat } = job.data;

    console.log("\n=== Starting Conversion Job ===");
    console.log(`Job ID: ${job.id}`);
    console.log(`From: ${fromFormat} -> To: ${toFormat}`);
    console.log(`Input: ${inputPath}`);
    console.log(`Output: ${outputPath}`);
    console.log(`Input exists: ${fileExists(inputPath)}`);

    console.log("👷 Worker cwd:", process.cwd());
    console.log("👷 Worker inputPath:", inputPath);
    console.log("👷 Worker exists:", fs.existsSync(inputPath));

    try {
      // Verify input file exists
      if (!fileExists(inputPath)) {
        throw new Error(`Input file not found: ${inputPath}`);
      }

      let result;

      // DOCX conversions
      if (fromFormat === "docx" && toFormat === "pdf") {
        console.log("Converting DOCX to PDF...");
        result = await docxService.convertDocxToPdf(inputPath, outputPath);
      } else if (fromFormat === "pdf" && toFormat === "docx") {
        console.log("Converting PDF to DOCX...");
        result = await docxService.convertPdfToDocx(inputPath, outputPath);
      }

      // EPUB conversions
      else if (fromFormat === "pdf" && toFormat === "epub") {
        console.log("Converting PDF to EPUB...");
        result = await epubService.convertPdfToEpub(inputPath, outputPath);
      } else if (fromFormat === "epub" && toFormat === "pdf") {
        console.log("Converting EPUB to PDF...");
        result = await epubService.convertEpubToPdf(inputPath, outputPath);
      }

      // Image to PDF
      else if (
        ["jpg", "jpeg", "png"].includes(fromFormat) &&
        toFormat === "pdf"
      ) {
        console.log(`Converting ${fromFormat.toUpperCase()} to PDF...`);
        result = await imageService.convertImageToPdf(inputPath, outputPath);
      }

      // PDF to Image
      else if (
        fromFormat === "pdf" &&
        ["jpg", "jpeg", "png"].includes(toFormat)
      ) {
        console.log(`Converting PDF to ${toFormat.toUpperCase()}...`);
        result = await imageService.convertPdfToImage(
          inputPath,
          outputPath,
          toFormat
        );
      }

      // HEIC conversions
      else if (fromFormat === "heic") {
        if (toFormat === "pdf") {
          console.log("Converting HEIC to PDF...");
          const tempJpg = outputPath.replace(".pdf", ".jpg");
          await heicService.convertHeicToFormat(inputPath, tempJpg, "JPEG");
          result = await imageService.convertImageToPdf(tempJpg, outputPath);
          await deleteFile(tempJpg);
        } else {
          console.log(`Converting HEIC to ${toFormat.toUpperCase()}...`);
          const format = toFormat.toUpperCase();
          result = await heicService.convertHeicToFormat(
            inputPath,
            outputPath,
            format
          );
        }
      }

      // Verify output was created
      if (!fileExists(result)) {
        throw new Error(`Output file was not created: ${result}`);
      }

      // Cleanup input file
      // await deleteFile(inputPath);

      console.log("Conversion completed successfully!");
      console.log(`Output: ${result}`);
      console.log("=== Job Complete ===\n");

      return {
        success: true,
        outputPath: result,
      };
    } catch (error) {
      console.error("=== Job Failed ===");
      console.error("Error:", error.message);
      console.error("Stack:", error.stack);

      // Cleanup input file even on failure
      // await deleteFile(inputPath);

      throw error;
    }
  }
}

module.exports = new ConversionJob();
