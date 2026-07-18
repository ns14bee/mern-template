import type { NextFunction, Request, Response } from 'express';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export function notFound(req: Request, _res: Response, next: NextFunction) {
  next(new AppError(`Route not found - ${req.originalUrl}`, 404));
}

function isDuplicateKeyError(err: unknown): err is { code: number; keyValue?: unknown } {
  return typeof err === 'object' && err !== null && (err as { code?: unknown }).code === 11000;
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let details: unknown;

  if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation failed';
    details = err.flatten().fieldErrors;
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (isDuplicateKeyError(err)) {
    statusCode = 409;
    message = 'Duplicate field value';
    details = err.keyValue;
  } else if (err instanceof TokenExpiredError) {
    statusCode = 401;
    message = 'Session expired, please log in again';
  } else if (err instanceof JsonWebTokenError) {
    statusCode = 401;
    message = 'Invalid authentication token';
  } else if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err instanceof Error) {
    message = env.NODE_ENV === 'production' ? message : err.message;
  }

  res.status(statusCode).json({
    status: 'error',
    message,
    ...(details ? { details } : {}),
    ...(env.NODE_ENV !== 'production' && err instanceof Error ? { stack: err.stack } : {}),
  });
}
