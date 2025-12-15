// server.js
require('dotenv').config();
const express = require('express');

const database = require('./database/connection');
const taskController = require('./src/controllers/taskController');
const errorHandler = require('./src/middleware/errorHandler');
const logger = require('./src/utils/logger');

const app = express();
const PORT = process.env.PORT || 3000;

// =======================
// Middleware
// =======================
app.use(express.json());
app.use(express.static('public'));

// Logging middleware
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.originalUrl}`);
    next();
});
  
// =======================
// Routes
// =======================

// ต้องอยู่ก่อน :id
app.get('/api/tasks/stats', taskController.getStatistics.bind(taskController));

// CRUD
app.get('/api/tasks', taskController.getAllTasks.bind(taskController));
app.get('/api/tasks/:id', taskController.getTaskById.bind(taskController));
app.post('/api/tasks', taskController.createTask.bind(taskController));
app.put('/api/tasks/:id', taskController.updateTask.bind(taskController));
app.delete('/api/tasks/:id', taskController.deleteTask.bind(taskController));

// Special action
app.patch(
    '/api/tasks/:id/next-status',
    taskController.moveToNextStatus.bind(taskController)
);

// =======================
// Error Handler (ต้องอยู่ล่างสุด)
// =======================
app.use(errorHandler);

// =======================
// Start Server
// =======================
async function startServer() {
    try {
        await database.connect();

        app.listen(PORT, () => {
            logger.info(`🚀 Server running at http://localhost:${PORT}`);
            logger.info(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
        });
    } catch (error) {
        logger.error('❌ Cannot start server', error);
        process.exit(1);
    }
}

// Graceful shutdown
process.on('SIGINT', async () => {
    logger.info('🛑 Shutting down server...');
    await database.close();
    process.exit(0);
});

startServer();
