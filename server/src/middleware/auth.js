import { User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { verifyAuthToken } from '../utils/token.js';

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  let token = '';

  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else if (req.query?.token && typeof req.query.token === 'string') {
    // Allow token query param strictly for browser-initiated file downloads
    token = req.query.token;
  }

  if (!token) {
    throw ApiError.unauthorized('Please sign in to access this resource.');
  }

  const decoded = verifyAuthToken(token);
  const user = await User.findById(decoded.sub);

  if (!user) {
    throw ApiError.unauthorized('User account no longer exists.');
  }

  req.user = user;
  return next();
});

export default requireAuth;
