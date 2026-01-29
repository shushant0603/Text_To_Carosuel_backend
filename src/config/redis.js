/**
 * 🔴 Redis Cache Configuration
 * 
 * Redis se connect karne ka logic
 * - Caching templates
 * - Session storage
 * - Rate limiting data
 * 
 * NOTE: Redis is OPTIONAL - app works without it
 */

const { createClient } = require('redis');

let redisClient = null;
let redisEnabled = false;

const connectRedis = async () => {
  // Skip Redis if disabled in env
  if (process.env.REDIS_ENABLED === 'false') {
    console.log('⚠️  Redis disabled in config, using in-memory fallback');
    return null;
  }

  try {
    redisClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      socket: {
        connectTimeout: 5000,
        reconnectStrategy: (retries) => {
          if (retries > 3) {
            console.log('⚠️  Redis connection failed, continuing without cache');
            return false; // Stop retrying
          }
          return Math.min(retries * 100, 3000);
        }
      }
    });

    redisClient.on('error', (err) => {
      // Only log once, not repeatedly
      if (redisEnabled) {
        console.error('Redis Client Error:', err.message);
        redisEnabled = false;
      }
    });

    redisClient.on('connect', () => {
      console.log('🔴 Redis connecting...');
    });

    redisClient.on('ready', () => {
      console.log('✅ Redis ready');
      redisEnabled = true;
    });

    await redisClient.connect();
    redisEnabled = true;
    return redisClient;
  } catch (error) {
    console.log('⚠️  Redis not available, app will work without caching');
    redisClient = null;
    redisEnabled = false;
    return null; // Don't throw, just return null
  }
};

const getRedisClient = () => {
  return redisEnabled ? redisClient : null;
};

// Check if Redis is available
const isRedisAvailable = () => redisEnabled;

// Cache helpers - gracefully handle when Redis is not available
const cacheSet = async (key, value, expirySeconds = 3600) => {
  if (!redisClient || !redisEnabled) return null;
  try {
    await redisClient.setEx(key, expirySeconds, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error('Redis SET error:', error);
    return false;
  }
};

const cacheGet = async (key) => {
  if (!redisClient || !redisEnabled) return null;
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Redis GET error:', error);
    return null;
  }
};

const cacheDelete = async (key) => {
  if (!redisClient || !redisEnabled) return null;
  try {
    await redisClient.del(key);
    return true;
  } catch (error) {
    console.error('Redis DEL error:', error);
    return false;
  }
};

module.exports = {
  connectRedis,
  getRedisClient,
  isRedisAvailable,
  cacheSet,
  cacheGet,
  cacheDelete
};
