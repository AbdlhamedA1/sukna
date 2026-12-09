import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Request, Response } from 'express';

import { connectDatabase } from './config/db.js';
import { createApp } from './server.js';

/**
 * Serverless entry point (Vercel). The Express app is built once per function
 * instance and the MongoDB connection is opened lazily, then reused by every
 * later invocation of that instance.
 *
 * `src/app.ts` stays the long-running server bootstrap; this file only adapts
 * the same app to the (req, res) signature Vercel expects.
 */
const app = createApp();
let connection: Promise<void> | null = null;

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  if (!connection) {
    connection = connectDatabase().catch((error: unknown) => {
      connection = null;
      throw error;
    });
  }

  await connection;
  app(req as unknown as Request, res as unknown as Response);
}
