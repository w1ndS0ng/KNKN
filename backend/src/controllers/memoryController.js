const path = require('path');
const pool = require('../config/database');
const blockchainService = require('../services/blockchainService');
const { getFileUrl, deleteFile, resolveFilePath } = require('../services/storageService');

/**
 * POST /api/memories/:tokenId/upload
 * Multipart body: files[], caption, ownershipId
 */
async function uploadMemories(req, res) {
  const { tokenId } = req.params;
  const { caption, ownershipId } = req.body;
  const userId = req.user.id;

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
    'SELECT id FROM ownerships WHERE id = ? AND artifact_id = ? AND user_id = ?',
    [resolvedOwnershipId, tokenId, userId]
  );
  if (rows.length === 0) {
    return res.status(403).json({ error: 'Bạn không có quyền tải lên cho quyền sở hữu này' });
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
  const currentUserId = req.user?.id || null;

  const [artifacts] = await pool.query('SELECT * FROM artifacts WHERE id = ?', [tokenId]);
  if (artifacts.length === 0) {
    return res.status(404).json({ error: 'Không tìm thấy hiện vật' });
  }

  const [memories] = await pool.query(
    `SELECT m.*, o.user_id, o.user_name
     FROM memories m
     JOIN ownerships o ON o.id = m.ownership_id
     WHERE m.artifact_id = ?
     ORDER BY m.uploaded_at DESC`,
    [tokenId]
  );

  const [ownerships] = await pool.query(
    `SELECT id, artifact_id, user_id, user_name, user_phone, user_email, nft_hash, nft_token_id, story, owned_at
     FROM ownerships WHERE artifact_id = ? ORDER BY owned_at DESC`,
    [tokenId]
  );

  const myOwnerships = currentUserId
    ? ownerships.filter((item) => item.user_id === currentUserId)
    : [];

  const mappedMemories = memories.map((memory) => ({
    ...memory,
    canEdit: currentUserId ? memory.user_id === currentUserId : false,
  }));

  return res.json({
    artifact: artifacts[0],
    memories: mappedMemories,
    ownership: ownerships[0] || null,
    ownerships,
    myOwnerships,
  });
}

async function updateMemory(req, res) {
  const memoryId = Number(req.params.memoryId);
  if (!Number.isInteger(memoryId) || memoryId <= 0) {
    return res.status(400).json({ error: 'Mã ký ức không hợp lệ' });
  }

  const [rows] = await pool.query(
    `SELECT m.*, o.user_id
     FROM memories m
     JOIN ownerships o ON o.id = m.ownership_id
     WHERE m.id = ?`,
    [memoryId]
  );
  if (rows.length === 0) return res.status(404).json({ error: 'Không tìm thấy ký ức' });

  const memory = rows[0];
  if (memory.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Bạn không có quyền chỉnh sửa ký ức này' });
  }

  let nextFileUrl = memory.file_url;
  let nextFileType = memory.file_type;
  if (req.file) {
    const ext = path.extname(req.file.originalname).toLowerCase();
    const videoExts = ['.mp4', '.mov', '.avi', '.webm'];
    nextFileType = videoExts.includes(ext) ? 'video' : 'image';
    nextFileUrl = getFileUrl(memory.artifact_id, req.file.filename);
  }

  const nextCaption = req.body.caption !== undefined ? req.body.caption : memory.caption;
  await pool.query(
    'UPDATE memories SET file_url = ?, file_type = ?, caption = ? WHERE id = ?',
    [nextFileUrl, nextFileType, nextCaption, memoryId]
  );

  if (req.file && nextFileUrl !== memory.file_url) {
    await deleteFile(resolveFilePath(memory.file_url));
  }

  const [[updated]] = await pool.query('SELECT * FROM memories WHERE id = ?', [memoryId]);
  return res.json({ success: true, memory: updated });
}

async function deleteMemoryById(req, res) {
  const memoryId = Number(req.params.memoryId);
  if (!Number.isInteger(memoryId) || memoryId <= 0) {
    return res.status(400).json({ error: 'Mã ký ức không hợp lệ' });
  }

  const [rows] = await pool.query(
    `SELECT m.file_url, o.user_id
     FROM memories m
     JOIN ownerships o ON o.id = m.ownership_id
     WHERE m.id = ?`,
    [memoryId]
  );
  if (rows.length === 0) return res.status(404).json({ error: 'Không tìm thấy ký ức' });
  if (rows[0].user_id !== req.user.id) {
    return res.status(403).json({ error: 'Bạn không có quyền xóa ký ức này' });
  }

  await pool.query('DELETE FROM memories WHERE id = ?', [memoryId]);
  await deleteFile(resolveFilePath(rows[0].file_url));
  return res.json({ success: true });
}

module.exports = { uploadMemories, getMemories, updateMemory, deleteMemoryById };
