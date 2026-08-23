import dotenv from 'dotenv';
import path from 'path';

// Load backend/.env (and fall back to .env.example values via process.env
// already set) before any test file evaluates src/config/env.ts.
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-secret-do-not-use-in-production';

jest.setTimeout(15000);
