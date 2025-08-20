const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const auth = require('../middleware/auth');
const File = require('../models/File');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadPath = process.env.UPLOAD_PATH || './uploads';
    try {
      await fs.mkdir(uploadPath, { recursive: true });
      cb(null, uploadPath);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB default
  },
  fileFilter: (req, file, cb) => {
    // Allow all file types for now, but you can add restrictions here
    cb(null, true);
  }
});

// Upload file (requires authentication)
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Generate unique 6-digit access code
    const accessCode = await File.generateAccessCode();

    // Create file record
    const file = new File({
      filename: req.file.filename,
      originalName: req.file.originalname,
      accessCode,
      user: req.user._id,
      size: req.file.size,
      mimetype: req.file.mimetype,
      path: req.file.path
    });

    await file.save();

    res.status(201).json({
      message: 'File uploaded successfully',
      file: {
        id: file._id,
        originalName: file.originalName,
        accessCode: file.accessCode,
        size: file.size,
        mimetype: file.mimetype,
        createdAt: file.createdAt
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Error uploading file' });
  }
});

// Get user's files (requires authentication)
router.get('/my-files', auth, async (req, res) => {
  try {
    const files = await File.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.json({
      files: files.map(file => ({
        id: file._id,
        originalName: file.originalName,
        accessCode: file.accessCode,
        size: file.size,
        mimetype: file.mimetype,
        downloads: file.downloads,
        createdAt: file.createdAt
      }))
    });
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({ message: 'Error fetching files' });
  }
});

// Delete file (requires authentication)
router.delete('/:fileId', auth, async (req, res) => {
  try {
    const file = await File.findOne({ 
      _id: req.params.fileId, 
      user: req.user._id 
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Delete file from filesystem
    try {
      await fs.unlink(file.path);
    } catch (fsError) {
      console.error('File system error:', fsError);
      // Continue with database deletion even if file doesn't exist
    }

    // Delete from database
    await File.findByIdAndDelete(file._id);

    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ message: 'Error deleting file' });
  }
});

// Download file with access code verification
router.post('/download/:accessCode', async (req, res) => {
  try {
    const { accessCode } = req.params;
    const { providedCode } = req.body;

    if (!providedCode) {
      return res.status(400).json({ message: 'Access code is required' });
    }

    if (providedCode !== accessCode) {
      return res.status(403).json({ message: 'Invalid access code' });
    }

    const file = await File.findOne({ accessCode });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Check if file exists on filesystem
    try {
      await fs.access(file.path);
    } catch (error) {
      return res.status(404).json({ message: 'File not found on server' });
    }

    // Increment download count
    file.downloads += 1;
    await file.save();

    // Send file
    res.download(file.path, file.originalName, (err) => {
      if (err) {
        console.error('Download error:', err);
        res.status(500).json({ message: 'Error downloading file' });
      }
    });
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ message: 'Error processing download' });
  }
});

// Get file info by access code (for download page)
router.get('/info/:accessCode', async (req, res) => {
  try {
    const { accessCode } = req.params;
    
    const file = await File.findOne({ accessCode });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.json({
      originalName: file.originalName,
      size: file.size,
      mimetype: file.mimetype,
      createdAt: file.createdAt
    });
  } catch (error) {
    console.error('Get file info error:', error);
    res.status(500).json({ message: 'Error fetching file info' });
  }
});

module.exports = router;
