const Redis = require('ioredis');
let redis = null;
function getRedis() {
  if (!process.env.REDIS_URL) return null;
  if (!redis) {
    redis = new Redis(process.env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: null, retryStrategy: () => null, enableOfflineQueue: false });
    redis.on('error', (err) => console.warn('Redis unavailable:', err.message));
  }
  return redis;
}
async function connectRedis() {
  const client = getRedis();
  if (!client) return false;
  try { if (client.status === 'wait') await client.connect(); return client.status === 'ready'; }
  catch (err) { console.warn('Continuing without Redis:', err.message); return false; }
}
module.exports = { getRedis, connectRedis };
