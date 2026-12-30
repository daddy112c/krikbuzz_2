import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const moduleDirectory = path.dirname(fileURLToPath(import.meta.url));
const backendEnvPath = path.resolve(moduleDirectory, '../../.env');
const rootEnvPath = path.resolve(moduleDirectory, '../../../.env');

dotenv.config({ path: backendEnvPath });
dotenv.config({ path: rootEnvPath });

function positiveInteger(value, fallback, name) {
    const parsed = Number(value ?? fallback);

    if (!Number.isInteger(parsed) || parsed <= 0) {
        throw new Error(`${name} must be a positive integer.`);
    }

    return parsed;
}

function integerInRange(value, fallback, name, minimum, maximum) {
    const parsed = positiveInteger(value, fallback, name);

    if (parsed < minimum || parsed > maximum) {
        throw new Error(`${name} must be between ${minimum} and ${maximum}.`);
    }

    return parsed;
}

const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret =
    process.env.JWT_SECRET ||
    (nodeEnv === 'production'
        ? ''
        : 'krikbuzz-dev-secret-change-in-production-32chars!');

if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error(
        'JWT_SECRET is required and must contain at least 32 characters. Configure app/backend/.env.',
    );
}

if (nodeEnv === 'production' && jwtSecret.startsWith('replace_with_')) {
    throw new Error('The example JWT_SECRET cannot be used in production.');
}

const smtpPort = integerInRange(
    process.env.SMTP_PORT,
    587,
    'SMTP_PORT',
    1,
    65535,
);

export const env = Object.freeze({
    nodeEnv,
    isProduction: nodeEnv === 'production',
    isTest: nodeEnv === 'test',
    port: positiveInteger(process.env.PORT, 5000, 'PORT'),
    webUrl: process.env.WEB_URL,
    mongodbUri:
        process.env.MONGODB_URI,
    redisUrl: process.env.REDIS_URL,
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    bcryptRounds: integerInRange(
        process.env.BCRYPT_ROUNDS,
        12,
        'BCRYPT_ROUNDS',
        10,
        15,
    ),
    passwordResetTtlMinutes: positiveInteger(
        process.env.PASSWORD_RESET_TOKEN_TTL_MINUTES,
        30,
        'PASSWORD_RESET_TOKEN_TTL_MINUTES',
    ),
    smtp: {
        host: process.env.SMTP_HOST || '',
        port: smtpPort,
        secure: process.env.SMTP_SECURE === 'true',
        user: process.env.SMTP_USER || '',
        password: process.env.SMTP_PASS || '',
        from: process.env.SMTP_FROM || 'Krikbuzz Live <no-reply@localhost>',
    },
    aiProvider: process.env.AI_PROVIDER || 'gemini',
    aiApiKey: process.env.AI_API_KEY || '',
    aiModel: process.env.AI_MODEL || '',
    aiTimeoutMs: positiveInteger(
        process.env.AI_TIMEOUT_MS,
        10000,
        'AI_TIMEOUT_MS',
    ),
    demoMode: process.env.DEMO_MODE !== 'false',
    demoMatchId: process.env.DEMO_MATCH_ID || 'demo',
    demoDeliveryIntervalMs: positiveInteger(
        process.env.DEMO_DELIVERY_INTERVAL_MS,
        3000,
        'DEMO_DELIVERY_INTERVAL_MS',
    ),
    demoOversPerInnings: positiveInteger(
        process.env.DEMO_OVERS_PER_INNINGS,
        5,
        'DEMO_OVERS_PER_INNINGS',
    ),
    admin: {
        email: process.env.ADMIN_EMAIL || '',
        password: process.env.ADMIN_PASSWORD || '',
        name: process.env.ADMIN_NAME || 'Krikbuzz Administrator',
        username: process.env.ADMIN_USERNAME || 'krikbuzz_admin',
        promoteExisting: process.env.ADMIN_PROMOTE_EXISTING || '',
    },
});