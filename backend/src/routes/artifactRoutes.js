const express = require('express');
const { getArtifact, claimArtifact } = require('../controllers/artifactController');

const router = express.Router();

router.get('/:tokenId', getArtifact);
router.post('/:tokenId/claim', claimArtifact);

module.exports = router;
