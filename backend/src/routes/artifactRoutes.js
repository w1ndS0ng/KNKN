const express = require('express');
const { listArtifacts, getArtifact, claimArtifact } = require('../controllers/artifactController');

const router = express.Router();

router.get('/', listArtifacts);
router.get('/:tokenId', getArtifact);
router.post('/:tokenId/claim', claimArtifact);

module.exports = router;
