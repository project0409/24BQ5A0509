/**
 * Backend Node.js Express Application
 * Integrates the local Logging Middleware package.
 */

const express = require('express');
const { Log } = require('../logging_middleware/logger');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Mock database connection
let dbConnected = true;

// Root Endpoint
app.get('/', (req, res) => {
    res.json({ status: 'Notification App Backend Running', port: PORT });
});

// Trigger Notification Route
app.post('/notify', async (req, res) => {
    const { userId, type, message } = req.body;

    // 1. Log Request Ingestion
    await Log('backend', 'info', 'controller', `Received notification dispatch request for userId=${userId || 'anonymous'}`);

    // 2. Validate inputs
    if (!userId || !type || !message) {
        const errorMsg = 'Invalid parameters. Need userId, type, and message.';
        await Log('backend', 'error', 'handler', `Type mismatch or missing parameters. Payload: ${JSON.stringify(req.body)}`);
        return res.status(400).json({ error: errorMsg });
    }

    // 3. Mock Database check (Trigger logs based on state)
    if (!dbConnected) {
        await Log('backend', 'fatal', 'db', 'Could not read user profile. Database connection is offline.');
        return res.status(500).json({ error: 'Internal Database Failure' });
    }

    // 4. Cache Hit simulation
    await Log('backend', 'debug', 'cache', `Redis lookup hit: user:settings:${userId}`);

    // 5. Success response
    await Log('backend', 'info', 'cron_job', `Notification dispatched to user queue successfully.`);
    return res.json({
        success: true,
        message: `Notification queued for ${userId} via ${type}`
    });
});

// Simulate Database Crash route
app.post('/simulate/db-crash', async (req, res) => {
    dbConnected = false;
    await Log('backend', 'fatal', 'db', 'Database crash simulated. Connection pool terminated.');
    res.json({ status: 'DB Offline simulated' });
});

// Simulate Database Recovery route
app.post('/simulate/db-recover', async (req, res) => {
    dbConnected = true;
    await Log('backend', 'info', 'db', 'Database connection re-established successfully.');
    res.json({ status: 'DB Online restored' });
});

// Global Error Handler
app.use(async (err, req, res, next) => {
    await Log('backend', 'error', 'handler', `Unhandled application runtime error: ${err.message}`);
    res.status(500).send('Internal Server Error');
});

// Start Server
const server = app.listen(PORT, async () => {
    console.log(`[NotificationApp] Server listening on port ${PORT}`);
    // Log startup
    await Log('backend', 'info', 'controller', `Notification Application Backend successfully booted on port ${PORT}`);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`[NotificationApp] Port ${PORT} is already in use. Set a different PORT or stop the running service.`);
    } else {
        console.error('[NotificationApp] Server error:', err);
    }
    process.exit(1);
});
