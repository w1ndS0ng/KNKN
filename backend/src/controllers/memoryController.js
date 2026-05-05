const path = require('path');
const pool = require('../config/database');
const blockchainService = require('../services/blockchainService');
const { getFileUrl } = require('../services/storageService');

/**
 * POST /api/memories/:tokenId/upload
 * Multipart body: files[], caption, ownershipId
 */
async function uploadMemories(req, res) {
  const { tokenId } = req.params;
  const { caption, ownershipId } = req.body;

  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'Vui lòng chọn ít nhất một file ảnh hoặc video' });
  }

  const [artifacts] = await pool.query('SELECT id FROM artifacts WHERE id = ?', [tokenId]);
  if (artifacts.length === 0) {
    return res.status(404).json({ error: 'Không tìm thấy hiện vật' });
  }

  const blockchain = await blockchainService.verifyToken(tokenId);
  if (!blockchain || !blockchain.valid) {
    return res.status(400).json({ error: 'Token không hợp lệ trên blockchain' });
  }

  if (!ownershipId) {
    return res.status(400).json({ error: 'Thiếu tham số bắt buộc: ownershipId' });
  }

  const resolvedOwnershipId = Number(ownershipId);
  if (!Number.isInteger(resolvedOwnershipId) || resolvedOwnershipId <= 0) {
    return res.status(400).json({ error: 'Mã quyền sở hữu không hợp lệ' });
  }

  const [rows] = await pool.query(
    'SELECT id FROM ownerships WHERE id = ? AND artifact_id = ?',
    [resolvedOwnershipId, tokenId]
  );
  if (rows.length === 0) {
    return res.status(403).json({ error: 'Quyền sở hữu không hợp lệ cho hiện vật này' });
  }

  const inserted = [];
  for (const file of req.files) {
    const ext = path.extname(file.originalname).toLowerCase();
    const videoExts = ['.mp4', '.mov', '.avi', '.webm'];
    const fileType = videoExts.includes(ext) ? 'video' : 'image';
    const fileUrl = getFileUrl(tokenId, file.filename);

    const [result] = await pool.query(
      `INSERT INTO memories (artifact_id, ownership_id, file_url, file_type, caption)
       VALUES (?, ?, ?, ?, ?)`,
      [tokenId, resolvedOwnershipId, fileUrl, fileType, caption || null]
    );

    inserted.push({
      id: result.insertId,
      artifact_id: tokenId,
      ownership_id: resolvedOwnershipId,
      file_url: fileUrl,
      file_type: fileType,
      caption: caption || null,
    });
  }

  return res.status(201).json({ success: true, memories: inserted });
}

/**
 * GET /api/memories/:tokenId
 * Returns all memories and artifact cultural info.
 */
async function getMemories(req, res) {
  const { tokenId } = req.params;

  const [artifacts] = await pool.query('SELECT * FROM artifacts WHERE id = ?', [tokenId]);
  if (artifacts.length === 0) {
    return res.status(404).json({ error: 'Không tìm thấy hiện vật' });
  }

  const [memories] = await pool.query(
    'SELECT * FROM memories WHERE artifact_id = ? ORDER BY uploaded_at DESC',
    [tokenId]
  );

  const [ownerships] = await pool.query(
    `SELECT id, artifact_id, user_name, user_phone, user_email, nft_hash, nft_token_id, owned_at
     FROM ownerships WHERE artifact_id = ? ORDER BY owned_at DESC LIMIT 1`,
    [tokenId]
  );

  return res.json({
    artifact: artifacts[0],
    memories,
    ownership: ownerships[0] || null,
  });
}

module.exports = { uploadMemories, getMemories };
