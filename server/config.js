import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

let resolvedJwtSecret = process.env.JWT_SECRET?.trim() || '';
if (!resolvedJwtSecret) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('FATAL: JWT_SECRET environment variable must be set in production.');
  }
  resolvedJwtSecret = crypto.randomBytes(32).toString('hex');
  console.warn('[Config] JWT_SECRET not set — using ephemeral development key for this process.');
}

const rawDbPath = process.env.DB_PATH || './data/flowbalance.sqlite';
const dbPath = path.isAbsolute(rawDbPath) ? rawDbPath : path.resolve(ROOT_DIR, rawDbPath);

export const config = {
  rootDir: ROOT_DIR,
  port: Number(process.env.PORT || 4000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
  dbPath,
  jwtSecret: resolvedJwtSecret,
  jwtExpiresSec: Number(process.env.JWT_EXPIRES_SEC || 43200),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60000),
  rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS || 120),
  authRateLimitMax: Number(process.env.AUTH_RATE_LIMIT_MAX || 20),
  staleMs: Number(process.env.TELEMETRY_STALE_MS || 10000),
  mqtt: {
    enabled: process.env.MQTT_ENABLED === 'true',
    brokerUrl: process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883',
    username: process.env.MQTT_USERNAME || '',
    password: process.env.MQTT_PASSWORD || '',
    deviceId: process.env.MQTT_DEVICE_ID || 'FLOWBALANCE_01',
    rejectUnauthorized: process.env.MQTT_TLS_REJECT_UNAUTHORIZED !== 'false',
  },
  deviceApiKey: process.env.DEVICE_API_KEY?.trim() || 'flowbalance-esp32-key-01',
  bootstrapAdmin: {
    username: process.env.BOOTSTRAP_ADMIN_USER?.trim() || '',
    email: process.env.BOOTSTRAP_ADMIN_EMAIL?.trim() || '',
    password: process.env.BOOTSTRAP_ADMIN_PASSWORD || '',
  },
};
