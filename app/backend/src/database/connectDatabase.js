import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import dns from "dns"

dns.setServers([
    '1.1.1.1',
    '8.8.8.8'
])

export async function connectDatabase() {
    mongoose.set('strictQuery', true);

    await mongoose.connect(env.mongodbUri, {
        autoIndex: !env.isProduction,
        serverSelectionTimeoutMS: 10000,
    });

    logger.info('MongoDB connected.', {
        database: mongoose.connection.name,
    });

    return mongoose.connection;
}

export async function disconnectDatabase() {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
}

export function isDatabaseReady() {
    return mongoose.connection.readyState === 1;
}