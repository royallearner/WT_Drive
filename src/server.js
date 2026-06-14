/**
 * Learning Platform - Express Server (Production Ready)
 */
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDb } = require('./config/database');

const apiRoutes = require('./routes/api');
const pageRoutes = require('./routes/pages');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

// Initialize database on startup
initDb();

// Routes
app.use('/api', apiRoutes);
app.use('/', pageRoutes);

app.listen(PORT, () => {
    console.log(`✅ Platform running at http://localhost:${PORT}`);
});
