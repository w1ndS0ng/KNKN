const fs = require('fs');
const path = require('path');

/**
 * Returns the public URL path for a stored file.
 */
function getFileUrl(tokenId, filename) {
  return `/uploads/${tokenId}/${filename}`;
}

/**
 * Deletes a file by its absolute path, ignoring missing-file errors.
 */
async function deleteFile(filePath) {
  try {
    await fs.promises.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
}

/**
 * Resolves a relative URL path (e.g. /uploads/tokenId/file.jpg) to an
 * absolute filesystem path inside the configured upload directory.
 */
function resolveFilePath(fileUrl) {
  const uploadBase = path.resolve(process.env.UPLOAD_DIR || './uploads');
  // fileUrl starts with /uploads/<tokenId>/<file> — strip leading /uploads
  const relative = fileUrl.replace(/^\/uploads\//, '');
  return path.join(uploadBase, relative);
}

module.exports = { getFileUrl, deleteFile, resolveFilePath };
