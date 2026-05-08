const express = require('express');
const { listPosts, createPost } = require('../controllers/forumController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/:tokenId', listPosts);
router.post('/:tokenId', requireAuth, createPost);

module.exports = router;
