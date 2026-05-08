const crypto = require('crypto');

/**
 * Verifies that an NFC token is authentic.
 * Mock implementation — replace with real Web3/ethers.js call when ready.
 */
async function verifyToken(tokenId) {
  // Simulate network latency
  await new Promise((resolve) => setTimeout(resolve, 20));
  return {
    valid: true,
    contractAddress: '0xMOCK' + tokenId.slice(0, 8).toUpperCase(),
  };
}

/**
 * Mints an NFT for the given token and user.
 * Mock implementation — replace with real smart-contract call when ready.
 */
async function mintNFT(tokenId, userInfo) {
  await new Promise((resolve) => setTimeout(resolve, 30));
  const nftHash = crypto
    .createHash('sha256')
    .update(tokenId + (userInfo.userPhone || '') + String(Date.now()))
    .digest('hex');
  return {
    nftHash,
    nftTokenId: `NFT-${tokenId.slice(0, 8).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
  };
}

module.exports = { verifyToken, mintNFT };
