import express from 'express';
import { ApiError } from './errors.js';

const parser = express.json({ limit: '16kb', strict: false, inflate: false });

function requireJsonType(req, res, next) {
  const type = (req.get('Content-Type') ?? '').split(';')[0].trim().toLowerCase();
  if (type !== 'application/json') {
    return next(new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Нужен Content-Type: application/json.'));
  }
  next();
}

function requireBody(req, res, next) {
  if (req.body === undefined || req.get('Content-Length') === '0') {
    return next(new ApiError(400, 'INVALID_JSON', 'Тело запроса пустое.'));
  }
  next();
}

export const jsonBody = [requireJsonType, parser, requireBody];
