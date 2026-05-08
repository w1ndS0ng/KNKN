const express = require('express');
const upload = require('../config/multer');
const {
  uploadMemories,
  getMemories,
  getSharedMemories,
  updateMemory,
  deleteMemoryById,
} = require('../controllers/memoryController');
const { optionalAuth, requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/:tokenId/upload', requireAuth, upload.array('files', 20), uploadMemories);
router.get('/:tokenId', optionalAuth, getMemories);
router.get('/:tokenId/shared', optionalAuth, getSharedMemories);
router.put('/:memoryId', requireAuth, upload.single('file'), updateMemory);
router.delete('/:memoryId', requireAuth, deleteMemoryById);

module.exports = router;
