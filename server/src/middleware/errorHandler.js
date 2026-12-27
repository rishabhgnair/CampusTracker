import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyPattern || {});
    message =
      fields.length > 0
        ? `A record with this ${fields.join(', ')} already exists.`
        : 'Duplicate resource conflict.';
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = details.map((d) => d.message).join('. ');
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please sign in again.';
  }

  // Multer upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = `File exceeds the maximum allowed size (${Math.round(
      env.maxFileSizeBytes / (1024 * 1024)
    )} MB).`;
  }
  if (err.name === 'MulterError' && statusCode === 500) {
    statusCode = 400;
  }

  if (statusCode >= 500 && !env.isTest) {
    console.error('[error]', err);
  }

  const payload = {
    success: false,
    message: env.isProd && statusCode === 500 && !(err instanceof ApiError)
      ? 'An unexpected server error occurred.'
      : message,
  };

  if (details) {
    payload.errors = details;
  }

  if (!env.isProd && statusCode >= 500) {
    payload.stack = err.stack;
  }

  return res.status(statusCode).json(payload);
}

export default errorHandler;
