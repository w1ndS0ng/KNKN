const pool = require('../config/database');

async function listPosts(req, res) {
  const { tokenId } = req.params;
  const [posts] = await pool.query(
    `SELECT p.id, p.artifact_id, p.user_id, p.user_name, p.content, p.created_at, p.ownership_id
     FROM forum_posts p
     WHERE p.artifact_id = ?
     ORDER BY p.created_at DESC`,
    [tokenId]
  );
  return res.json({ posts });
}

async function createPost(req, res) {
  const { tokenId } = req.params;
  const { content, ownershipId } = req.body;
  if (!content || !String(content).trim()) {
    return res.status(400).json({ error: 'Nội dung bài chia sẻ không được để trống' });
  }

  let resolvedOwnershipId = null;
  if (ownershipId) {
    const parsed = Number(ownershipId);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      return res.status(400).json({ error: 'Mã quyền sở hữu không hợp lệ' });
    }
    const [ownerRows] = await pool.query(
      'SELECT id FROM ownerships WHERE id = ? AND user_id = ? AND artifact_id = ?',
      [parsed, req.user.id, tokenId]
    );
    if (ownerRows.length === 0) {
      return res.status(403).json({ error: 'Bạn không có quyền liên kết quyền sở hữu này' });
    }
    resolvedOwnershipId = parsed;
  }

  const [artifactRows] = await pool.query('SELECT id FROM artifacts WHERE id = ?', [tokenId]);
  if (artifactRows.length === 0) {
    return res.status(404).json({ error: 'Không tìm thấy hiện vật' });
  }

  const [result] = await pool.query(
    `INSERT INTO forum_posts (artifact_id, user_id, ownership_id, user_name, content)
     VALUES (?, ?, ?, ?, ?)`,
    [tokenId, req.user.id, resolvedOwnershipId, req.user.username, String(content).trim()]
  );

  const [[post]] = await pool.query('SELECT * FROM forum_posts WHERE id = ?', [result.insertId]);
  return res.status(201).json({ success: true, post });
}

module.exports = { listPosts, createPost };
