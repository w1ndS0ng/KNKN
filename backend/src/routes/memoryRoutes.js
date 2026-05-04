const express = require('express');
const upload = require('../config/multer');
const { uploadMemories, getMemories } = require('../controllers/memoryController');

const router = express.Router();

router.post('/:tokenId/upload', upload.array('files', 20), uploadMemories);
router.get('/:tokenId', getMemories);

module.exports = router;
