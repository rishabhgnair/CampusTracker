import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

export function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const details = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path || err.param || 'field',
    message: err.msg,
  }));

  return next(
    ApiError.badRequest(details[0]?.message || 'Validation failed', details)
  );
}

export default validate;
