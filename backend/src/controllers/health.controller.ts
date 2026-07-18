import type { Request, Response } from 'express';
import mongoose from 'mongoose';

const READY_STATES: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getHealth(_req: Request, res: Response) {
  res.json({
    status: 'ok',
    db: READY_STATES[mongoose.connection.readyState] ?? 'unknown',
  });
}
