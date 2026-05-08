const pool = require('../config/database');
const blockchainService = require('../services/blockchainService');

/**
 * GET /api/artifacts
 * Returns list of artifacts for the landing page.
 */
async function listArtifacts(req, res) {
  try {
    const [artifacts] = await pool.query(
      `SELECT a.*, COUNT(o.id) AS ownershipCount,
              (a.remaining_stock <= 0) AS soldOut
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
    `SELECT o.*, u.username
     FROM ownerships o
     JOIN users u ON u.id = o.user_id
     WHERE o.artifact_id = ?
     ORDER BY o.owned_at DESC
     LIMIT 1`,
    [tokenId]
  );

  const [myOwnerships] = req.user
    ? await pool.query(
      `SELECT id, artifact_id, nft_token_id, story, owned_at
       FROM ownerships
       WHERE artifact_id = ? AND user_id = ?
       ORDER BY owned_at DESC`,
      [tokenId, req.user.id]
    )
    : [[]];

  let response;
  if (ownerships.length === 0) {
    response = { status: 'new', artifact, blockchain, soldOut: artifact.remaining_stock <= 0, myOwnerships };
  } else {
    const ownership = ownerships[0];
    const [[{ memoriesCount }]] = await pool.query(
      'SELECT COUNT(*) AS memoriesCount FROM memories WHERE artifact_id = ?',
      [tokenId]
    );
    response = {
      status: 'owned',
      artifact,
      ownership,
      memoriesCount,
      blockchain,
      soldOut: artifact.remaining_stock <= 0,
      myOwnerships,
    };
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
  const { id: userId, username } = req.user;
  const { userName, userPhone, userEmail } = req.body;

  if (!userName || !userPhone) {
    return res.status(400).json({ error: 'Vui lòng nhập họ tên và số điện thoại' });
  }

  const [artifacts] = await pool.query(
    'SELECT id, remaining_stock FROM artifacts WHERE id = ?',
    [tokenId]
  );
  if (artifacts.length === 0) {
    return res.status(404).json({ error: 'Không tìm thấy hiện vật' });
  }
  if (artifacts[0].remaining_stock <= 0) {
    return res.status(409).json({ error: 'Hiện vật đã hết hàng' });
  }

  const blockchain = await blockchainService.verifyToken(tokenId);
  if (!blockchain || !blockchain.valid) {
    return res.status(400).json({ error: 'Token không hợp lệ trên blockchain' });
  }

  const [existingOwnerships] = await pool.query(
    'SELECT id FROM ownerships WHERE artifact_id = ? AND user_id = ? LIMIT 1',
    [tokenId, userId]
  );
  if (existingOwnerships.length > 0) {
    return res.status(409).json({ error: 'Mỗi tài khoản chỉ có thể sở hữu 1 NFT cho mẫu hiện vật này' });
  }

  const nft = await blockchainService.mintNFT(tokenId, { userName, userPhone, userEmail });

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [stockRows] = await connection.query(
      'SELECT remaining_stock FROM artifacts WHERE id = ? FOR UPDATE',
      [tokenId]
    );
    if (stockRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ error: 'Không tìm thấy hiện vật' });
    }
    if (stockRows[0].remaining_stock <= 0) {
      await connection.rollback();
      return res.status(409).json({ error: 'Hiện vật đã hết hàng' });
    }

    const [lockedOwnerships] = await connection.query(
      'SELECT id FROM ownerships WHERE artifact_id = ? AND user_id = ? LIMIT 1',
      [tokenId, userId]
    );
    if (lockedOwnerships.length > 0) {
      await connection.rollback();
      return res.status(409).json({ error: 'Mỗi tài khoản chỉ có thể sở hữu 1 NFT cho mẫu hiện vật này' });
    }

    const [result] = await connection.query(
      `INSERT INTO ownerships (artifact_id, user_id, user_name, user_phone, user_email, nft_hash, nft_token_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [tokenId, userId, userName || username, userPhone, userEmail || null, nft.nftHash, nft.nftTokenId]
    );

    await connection.query(
      'UPDATE artifacts SET remaining_stock = remaining_stock - 1 WHERE id = ?',
      [tokenId]
    );
    await connection.commit();

    const [[ownership]] = await pool.query('SELECT * FROM ownerships WHERE id = ?', [result.insertId]);
    return res.status(201).json({ success: true, ownership, nft });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Mỗi tài khoản chỉ có thể sở hữu 1 NFT cho mẫu hiện vật này' });
    }
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = { listArtifacts, getArtifact, claimArtifact };
