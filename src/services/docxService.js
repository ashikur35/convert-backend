const fs = require("fs").promises;
const fsSync = require("fs");
const path = require("path");
const { spawn } = require("child_process");

class DocxService {
  /**
   * Convert DOCX to PDF using LibreOffice
   */
  async convertDocxToPdf(inputPath, outputPath) {
    const absoluteInputPath = path.resolve(inputPath);
    const absoluteOutputPath = path.resolve(outputPath);
    const outDir = path.dirname(absoluteOutputPath);

    if (!fsSync.existsSync(absoluteInputPath)) {
      throw new Error(`Input file not found: ${absoluteInputPath}`);
    }

    // ✅ Ensure output directory exists
    fsSync.mkdirSync(outDir, { recursive: true });

    const sofficePath =
      "C:\\Program Files\\LibreOffice\\program\\soffice.exe";

    return new Promise((resolve, reject) => {
      let stderr = "";

      const args = [
        "--headless",
        "--convert-to",
        "pdf",
        "--outdir",
        outDir,
        absoluteInputPath,
      ];

      const soffice = spawn(sofficePath, args, {
        cwd: path.dirname(sofficePath),
        env: {
          ...process.env,
          HOME: process.env.USERPROFILE,
          USERPROFILE: process.env.USERPROFILE,
        },
      });

      soffice.stderr.on("data", (d) => (stderr += d.toString()));

      soffice.on("close", (code) => {
        if (code !== 0) {
          return reject(
            new Error(`LibreOffice failed (${code}): ${stderr}`)
          );
        }

        const inputBase = path.basename(
          absoluteInputPath,
          path.extname(absoluteInputPath)
        );

        const generatedPdf = path.join(outDir, `${inputBase}.pdf`);

        if (!fsSync.existsSync(generatedPdf)) {
          return reject(
            new Error("LibreOffice did not generate PDF")
          );
        }

        fsSync.renameSync(generatedPdf, absoluteOutputPath);
        resolve(absoluteOutputPath);
      });
    });
  }

  /**
   * Convert PDF to DOCX using LibreOffice
   */
 async convertPdfToDocx(inputPath, outputPath) {
  const absoluteInputPath = path.resolve(inputPath);
  const absoluteOutputPath = path.resolve(outputPath);
  const outDir = path.dirname(absoluteOutputPath);

  fsSync.mkdirSync(outDir, { recursive: true });

  const sofficePath =
    "C:\\Program Files\\LibreOffice\\program\\soffice.exe";

  return new Promise((resolve, reject) => {
    let stderr = "";

    const soffice = spawn(
      sofficePath,
      [
        "--headless",
        "--convert-to",
        'docx:"MS Word 2007 XML"',
        "--outdir",
        outDir,
        absoluteInputPath,
      ],
      {
        cwd: path.dirname(sofficePath),
        env: {
          ...process.env,
          HOME: process.env.USERPROFILE,
          USERPROFILE: process.env.USERPROFILE,
        },
      }
    );

    soffice.stderr.on("data", (d) => (stderr += d.toString()));

    soffice.on("close", (code) => {
      const inputBase = path.basename(
        absoluteInputPath,
        path.extname(absoluteInputPath)
      );

      const generatedDocx = path.join(outDir, `${inputBase}.docx`);

      if (!fsSync.existsSync(generatedDocx)) {
        return reject(
          new Error(
            "LibreOffice did not generate DOCX (PDF may be scanned or unsupported)"
          )
        );
      }

      fsSync.renameSync(generatedDocx, absoluteOutputPath);
      resolve(absoluteOutputPath);
    });
  });
}

}

module.exports = new DocxService();
