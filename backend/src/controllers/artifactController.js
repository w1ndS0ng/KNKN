const pool = require('../config/database');
const blockchainService = require('../services/blockchainService');

/**
 * GET /api/artifacts
 * Returns list of artifacts for the landing page.
 */
async function listArtifacts(req, res) {
  try {
    const [artifacts] = await pool.query(
      `SELECT a.*, COUNT(o.id) AS ownershipCount
       FROM artifacts a
       LEFT JOIN ownerships o ON o.artifact_id = a.id
       GROUP BY a.id
       ORDER BY a.created_at DESC`
    );

    return res.json({ artifacts });
  } catch (error) {
    console.error('[ERROR] listArtifacts', error.message);
    return res.status(500).json({ error: 'Không thể tải danh sách hiện vật' });
  }
}

/**
 * GET /api/artifacts/:tokenId
 * Returns artifact data plus ownership/claim status.
 * Also emits a real-time Socket.io event so display screens update instantly.
 */
async function getArtifact(req, res) {
  const { tokenId } = req.params;

  const [artifacts] = await pool.query('SELECT * FROM artifacts WHERE id = ?', [tokenId]);
  if (artifacts.length === 0) {
    return res.status(404).json({ error: 'Không tìm thấy hiện vật' });
  }
  const artifact = artifacts[0];

  const blockchain = await blockchainService.verifyToken(tokenId);
  if (!blockchain || !blockchain.valid) {
    return res.status(400).json({ error: 'Token không hợp lệ trên blockchain' });
  }

  const [ownerships] = await pool.query(
    'SELECT * FROM ownerships WHERE artifact_id = ? ORDER BY owned_at DESC LIMIT 1',
    [tokenId]
  );

  let response;
  if (ownerships.length === 0) {
    response = { status: 'new', artifact, blockchain };
  } else {
    const ownership = ownerships[0];
    const [[{ memoriesCount }]] = await pool.query(
      'SELECT COUNT(*) AS memoriesCount FROM memories WHERE artifact_id = ?',
      [tokenId]
    );
    response = { status: 'owned', artifact, ownership, memoriesCount, blockchain };
  }

  // Emit real-time event to all display screens
  const io = req.app.get('io');
  if (io) {
    io.emit('artifact:viewed', { artifact, status: response.status });
  }

  return res.json(response);
}

/**
 * POST /api/artifacts/:tokenId/claim
 * Body: { userName, userPhone, userEmail }
 */
async function claimArtifact(req, res) {
  const { tokenId } = req.params;
  const { userName, userPhone, userEmail } = req.body;

  if (!userName || !userPhone) {
    return res.status(400).json({ error: 'Vui lòng nhập họ tên và số điện thoại' });
  }

  const [artifacts] = await pool.query('SELECT id FROM artifacts WHERE id = ?', [tokenId]);
  if (artifacts.length === 0) {
    return res.status(404).json({ error: 'Không tìm thấy hiện vật' });
  }

  const blockchain = await blockchainService.verifyToken(tokenId);
  if (!blockchain || !blockchain.valid) {
    return res.status(400).json({ error: 'Token không hợp lệ trên blockchain' });
  }

  const [existingOwners] = await pool.query(
    'SELECT id FROM ownerships WHERE artifact_id = ?',
    [tokenId]
  );
  if (existingOwners.length > 0) {
    return res.status(409).json({ error: 'Hiện vật này đã được nhận sở hữu' });
  }

  const nft = await blockchainService.mintNFT(tokenId, { userName, userPhone, userEmail });

  const [result] = await pool.query(
    `INSERT INTO ownerships (artifact_id, user_name, user_phone, user_email, nft_hash, nft_token_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [tokenId, userName, userPhone, userEmail || null, nft.nftHash, nft.nftTokenId]
  );

  const [[ownership]] = await pool.query('SELECT * FROM ownerships WHERE id = ?', [result.insertId]);

  return res.status(201).json({ success: true, ownership, nft });
}

module.exports = { listArtifacts, getArtifact, claimArtifact };
