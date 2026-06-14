const express = require('express');
const router = express.Router();
const path = require('path');

const publicPath = path.join(__dirname, '..', '..', 'public');

router.get('/learn', (req, res) => {
    res.sendFile(path.join(publicPath, 'learn.html'));
});

router.get('/resources', (req, res) => {
    res.sendFile(path.join(publicPath, 'resources.html'));
});

// Fallback to index.html (Homepage)
router.get('*', (req, res) => {
    res.sendFile(path.join(publicPath, 'index.html'));
});

module.exports = router;
