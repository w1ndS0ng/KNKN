const express = require('express');
const { requireAuth } = require('../middleware/authMiddleware');
const { getMyOwnerships, updateOwnershipStory } = require('../controllers/ownershipController');

const router = express.Router();

router.get('/me', requireAuth, getMyOwnerships);
router.patch('/:ownershipId/story', requireAuth, updateOwnershipStory);

module.exports = router;
