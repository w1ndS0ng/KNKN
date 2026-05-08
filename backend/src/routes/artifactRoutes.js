const express = require('express');
const { listArtifacts, getArtifact, claimArtifact } = require('../controllers/artifactController');
const { optionalAuth, requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', listArtifacts);
router.get('/:tokenId', optionalAuth, getArtifact);
router.post('/:tokenId/claim', requireAuth, claimArtifact);

module.exports = router;
