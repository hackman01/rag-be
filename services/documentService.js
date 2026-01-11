// Install dependencies first:
// npm install pdf-parse mammoth

const fs = require('fs').promises;
const path = require('path');
const pdf = require('pdf-parse-new');
const mammoth = require('mammoth');

/**
 * Parse any document (PDF, TXT, DOCX, MD)
 * @param {string} filePath - Path to the document file
 * @returns {Promise<string>} - Parsed text content
 */
async function parseDocument(filePath) {
  try {
    const fileExtension = path.extname(filePath).toLowerCase();
    
    switch (fileExtension) {
      case '.txt':
      case '.md':
        return await parsePlainText(filePath);
      
      case '.pdf':
        return await parsePDF(filePath);
      
      case '.docx':
        return await parseDOCX(filePath);
      
      default:
        throw new Error(`Unsupported file type: ${fileExtension}`);
    }
  } catch (error) {
    throw new Error(`Failed to parse document: ${error.message}`);
  }
}

/**
 * Parse plain text files (TXT, MD)
 */
async function parsePlainText(filePath) {
  const content = await fs.readFile(filePath, 'utf-8');
  return content;
}

/**
 * Parse PDF files
 */
async function parsePDF(filePath) {
  const dataBuffer = await fs.readFile(filePath);
  const data = await pdf(dataBuffer);
  return data.text;
}

/**
 * Parse DOCX files
 */
async function parseDOCX(filePath) {
  const buffer = await fs.readFile(filePath);
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

/**
 * Parse multiple documents from a directory
 */
async function parseDirectory(dirPath) {
  const files = await fs.readdir(dirPath);
  const results = [];

  for (const file of files) {
    const filePath = path.join(dirPath, file);
    const stats = await fs.stat(filePath);

    if (stats.isFile()) {
      try {
        const content = await parseDocument(filePath);
        results.push({
          filename: file,
          content: content,
          success: true
        });
      } catch (error) {
        results.push({
          filename: file,
          error: error.message,
          success: false
        });
      }
    }
  }

  return results;
}

// Export for use as a module
module.exports = {
  parseDocument,
  parsePlainText,
  parsePDF,
  parseDOCX,
  parseDirectory
};
