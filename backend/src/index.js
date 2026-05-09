require('dotenv').config();
require('express-async-errors');

const express = require('express');
const http = require('http');
const { Server: SocketServer } = require('socket.io');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const { interactionLogger, appendSystemErrorLog, ensureLogFiles } = require('./services/logService');

const artifactRoutes = require('./routes/artifactRoutes');
const memoryRoutes = require('./routes/memoryRoutes');
const authRoutes = require('./routes/authRoutes');
const ownershipRoutes = require('./routes/ownershipRoutes');
const forumRoutes = require('./routes/forumRoutes');

const app = express();
const httpServer = http.createServer(app);
const PORT = process.env.PORT || 3001;

const corsOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';

const io = new SocketServer(httpServer, {
  cors: {
    origin: corsOrigin,
    methods: ['GET', 'POST'],
  },
});

// Attach io to app so controllers can emit events
app.set('io', io);

io.on('connection', (socket) => {
  console.log('[Socket.io] Client connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('[Socket.io] Client disconnected:', socket.id);
  });
});

// Ensure uploads directory exists
const uploadDir = path.resolve(process.env.UPLOAD_DIR || './uploads');
fs.mkdirSync(uploadDir, { recursive: true });
ensureLogFiles();

// Middleware
app.use(cors({
  origin: corsOrigin,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(interactionLogger);

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Quá nhiều yêu cầu, vui lòng thử lại sau.' },
});

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Quá nhiều lần tải lên, vui lòng thử lại sau.' },
});

// Serve uploaded files as static assets
app.use('/uploads', express.static(uploadDir));

// API Routes
app.use('/api/artifacts', apiLimiter, artifactRoutes);
app.use('/api/memories', uploadLimiter, memoryRoutes);
app.use('/api/auth', apiLimiter, authRoutes);
app.use('/api/ownerships', apiLimiter, ownershipRoutes);
app.use('/api/forum', apiLimiter, forumRoutes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint không tồn tại' });
});

// Global error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message, err.stack);
  appendSystemErrorLog({
    timestamp: new Date().toISOString(),
    type: 'unhandled_error',
    route: `${req.method} ${req.originalUrl}`,
    userId: req.user?.id || null,
    message: err.message,
    stack: err.stack,
  });

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'File quá lớn. Giới hạn 50MB mỗi file.' });
  }
  if (err.message && err.message.includes('Chỉ chấp nhận')) {
    return res.status(415).json({ error: err.message });
  }

  const status = err.status || err.statusCode || 500;
  res.status(status).json({ error: err.message || 'Lỗi máy chủ nội bộ' });
});

httpServer.listen(PORT, () => {
  console.log(`KNKN Backend running on http://localhost:${PORT}`);
});

module.exports = app;
