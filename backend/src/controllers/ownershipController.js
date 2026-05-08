const pool = require('../config/database');

async function getMyOwnerships(req, res) {
  const [rows] = await pool.query(
    `SELECT o.*, a.name AS artifact_name, a.image_url AS artifact_image_url, a.id AS artifact_token_id,
            (SELECT COUNT(*) FROM memories m WHERE m.ownership_id = o.id) AS memories_count
     FROM ownerships o
     JOIN artifacts a ON a.id = o.artifact_id
     WHERE o.user_id = ?
     ORDER BY o.owned_at DESC`,
    [req.user.id]
  );
  return res.json({ ownerships: rows });
}

async function updateOwnershipStory(req, res) {
  const ownershipId = Number(req.params.ownershipId);
  const { story } = req.body;
  if (!Number.isInteger(ownershipId) || ownershipId <= 0) {
    return res.status(400).json({ error: 'Mã quyền sở hữu không hợp lệ' });
  }

  const [rows] = await pool.query(
    'SELECT id FROM ownerships WHERE id = ? AND user_id = ?',
    [ownershipId, req.user.id]
  );
  if (rows.length === 0) {
    return res.status(403).json({ error: 'Bạn không có quyền chỉnh sửa câu chuyện của quyền sở hữu này' });
  }

  await pool.query('UPDATE ownerships SET story = ? WHERE id = ?', [story || null, ownershipId]);
  const [[updated]] = await pool.query('SELECT * FROM ownerships WHERE id = ?', [ownershipId]);
  return res.json({ success: true, ownership: updated });
}

module.exports = { getMyOwnerships, updateOwnershipStory };
