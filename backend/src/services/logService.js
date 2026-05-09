const fs = require('fs');
const path = require('path');

const logsDir = path.resolve(__dirname, '../../logs');
const interactionLogFile = path.join(logsDir, 'api-interactions.txt');
const errorLogFile = path.join(logsDir, 'system-errors.txt');

const SENSITIVE_KEY_REGEX = /(password|token|authorization)/i;
let writeQueue = Promise.resolve();

function ensureLogFiles() {
  try {
    fs.mkdirSync(logsDir, { recursive: true });

    if (!fs.existsSync(interactionLogFile)) {
      fs.writeFileSync(interactionLogFile, '', 'utf8');
    }

    if (!fs.existsSync(errorLogFile)) {
      fs.writeFileSync(errorLogFile, '', 'utf8');
    }
  } catch (error) {
    console.error('[LOG_INIT_ERROR]', error.message);
    throw new Error('Không thể khởi tạo thư mục hoặc file log');
  }
}

function sanitizeValue(value) {
  if (value == null) return value;

  if (Buffer.isBuffer(value)) {
    return '[Buffer]';
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }

  if (typeof value === 'object') {
    const result = {};
    Object.entries(value).forEach(([key, nestedValue]) => {
      if (SENSITIVE_KEY_REGEX.test(key)) {
        result[key] = '[REDACTED]';
      } else {
        result[key] = sanitizeValue(nestedValue);
      }
    });
    return result;
  }

  return value;
}

function normalizeResponseBody(body) {
  if (body === undefined) return undefined;
  if (typeof body === 'string') return body;
  return sanitizeValue(body);
}

function appendLine(filePath, data) {
  const line = `${JSON.stringify(data)}\n`;
  writeQueue = writeQueue
    .then(() => fs.promises.appendFile(filePath, line, 'utf8'))
    .catch((err) => {
      console.error('[LOG_ERROR]', err.message);
    });
}

function appendInteractionLog(payload) {
  appendLine(interactionLogFile, payload);
}

function appendSystemErrorLog(payload) {
  appendLine(errorLogFile, payload);
}

function interactionLogger(req, res, next) {
  const startedAt = Date.now();
  let responseBody;
  let isLogged = false;

  const originalJson = res.json.bind(res);
  const originalSend = res.send.bind(res);

  res.json = (body) => {
    responseBody = normalizeResponseBody(body);
    return originalJson(body);
  };

  res.send = (body) => {
    if (responseBody === undefined) {
      responseBody = normalizeResponseBody(body);
    }
    return originalSend(body);
  };

  const writeLog = () => {
    if (isLogged) return;
    isLogged = true;

    res.removeListener('finish', writeLog);
    res.removeListener('close', writeLog);

    const logPayload = {
      timestamp: new Date().toISOString(),
      type: 'api_interaction',
      route: `${req.method} ${req.originalUrl}`,
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
      userId: req.user?.id || null,
      request: {
        query: sanitizeValue(req.query),
        params: sanitizeValue(req.params),
        body: sanitizeValue(req.body),
      },
      response: responseBody,
    };

    appendInteractionLog(logPayload);

    if (res.statusCode >= 400) {
      appendSystemErrorLog({
        timestamp: logPayload.timestamp,
        type: 'api_error_response',
        route: logPayload.route,
        statusCode: logPayload.statusCode,
        userId: logPayload.userId,
        response: responseBody,
      });
    }
  };

  res.once('finish', writeLog);
  res.once('close', writeLog);

  next();
}

module.exports = {
  interactionLogger,
  appendSystemErrorLog,
  ensureLogFiles,
};
