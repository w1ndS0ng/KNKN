# KNKN – Di Sản Văn Hóa / Cultural Heritage Souvenir System

A full-stack NFC-based cultural heritage system. Tourists tap a physical artifact's NFC chip → browser opens `/artifact/{tokenId}` → they can claim ownership and upload memories, which are stored alongside a mocked NFT on the blockchain.

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | Vite + React 18, React Router 6, Tailwind CSS (CDN) |
| Backend | Node.js + Express |
| Database | MySQL 8.0 via `mysql2` |
| File Storage | Local filesystem (`uploads/`), swappable for S3 |
| Blockchain | Mock service (interface ready for Web3/ethers.js) |
| Container | Docker + docker-compose |

## Quick Start

### With Docker (recommended)
```bash
docker-compose up --build
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001
- MySQL: localhost:3306

### Local Development

**Backend**
```bash
cd backend
cp .env.example .env   # adjust DB credentials
npm install
npm run dev            # nodemon hot-reload on :3001
```

**Frontend**
```bash
cd frontend
cp .env.example .env   # VITE_API_URL=http://localhost:3001
npm install
npm run dev            # Vite dev server on :5173
```

## API Reference

| Method | Path | Description |
|---|---|---|
| GET | `/api/artifacts/:tokenId` | Get artifact + claim status |
| POST | `/api/artifacts/:tokenId/claim` | Claim ownership + mint NFT |
| POST | `/api/memories/:tokenId/upload` | Upload photos/videos (multipart, yêu cầu ownershipId) |
| GET | `/api/memories/:tokenId` | Get all memories for artifact |
| GET | `/health` | Health check |

## Sample Artifacts (pre-seeded)
| Token ID | Name |
|---|---|
| `artifact-trong-dong-001` | Trống Đồng Đông Sơn |
| `artifact-ao-dai-002` | Áo Dài Truyền Thống |
| `artifact-non-la-003` | Nón Lá Việt Nam |

### Test a flow
```
http://localhost:5173/artifact/artifact-trong-dong-001
```

## Project Structure
```
KNKN/
├── backend/
│   ├── src/
│   │   ├── config/         # DB pool, multer upload config
│   │   ├── services/       # storageService, blockchainService (mock)
│   │   ├── controllers/    # artifactController, memoryController
│   │   ├── routes/         # Express routers
│   │   └── index.js        # Entry point
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.sql
│   └── uploads/            # Gitignored – served as static files
├── frontend/
│   ├── src/
│   │   ├── pages/          # ArtifactPage, UploadMemoryPage, ViewMemoriesPage
│   │   ├── components/     # ArtifactInfo, MemoryUploader, MemoryGallery
│   │   └── services/api.js # Axios API client
│   └── nginx.conf          # Production nginx config (Docker)
└── docker-compose.yml
```

## Replacing the Mock Blockchain
Edit `backend/src/services/blockchainService.js` — the two functions (`verifyToken`, `mintNFT`) have the same interface as a real Web3/ethers.js implementation.
