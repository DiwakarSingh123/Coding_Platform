const { createClient } = require('redis');
require('dotenv').config();

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASSWORD || 'zfMcF90OY5CfNBHQQzK5gtBlI0gsvGw3',
    socket: {
        host: process.env.REDIS_HOST || 'redis-16619.c91.us-east-1-3.ec2.cloud.redislabs.com',
        port: parseInt(process.env.REDIS_PORT || '16619')
    }
});

redisClient.on('error', (err) => {
    console.error('Redis Client Error:', err.message || err);
});

module.exports = redisClient;
