const express = require('express');
const multer = require('multer');
const path = require('path');
// ❌ REMOVE these ESM-only lines:
// const { fileURLToPath } = require('url');
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

const { uploadDocument } = require('../controllers/uploadController');

const router = express.Router();
const UPLOAD_DIR = path.join(__dirname, '../uploads');  // ✅ __dirname works in CommonJS

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.docx', '.txt', '.md'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      return cb(null, true);
    }
    cb(new Error('Invalid file type. Only PDF, DOCX, TXT, and MD files are allowed.'));
  }
});

// Handle file upload
router.post('/upload', upload.single('file'), uploadDocument);

module.exports = router;  // ✅ CommonJS export
