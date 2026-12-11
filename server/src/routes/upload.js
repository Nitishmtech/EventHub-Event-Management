const express = require('express');
const auth = require('../middleware/auth');
const upload = require('../utils/upload');
const { httpError } = require('../utils/http');

const router = express.Router();

// POST /api/upload  (field name: file) -> { url }
router.post('/', auth, upload.single('file'), (req, res) => {
  if (!req.file) throw httpError(400, 'No file uploaded');
  res.json({ url: `/uploads/${req.file.filename}` });
});

module.exports = router;
