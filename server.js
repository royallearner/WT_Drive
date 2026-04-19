/**
 * Learning Platform - Express Server
 * Serves static frontend + API endpoints for content and code execution.
 */
const express = require('express');
const cors = require('cors');
const path = require('path');
const { getDb, initDb } = require('./db/init');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Initialize database on startup
initDb();

// ─── API Routes ────────────────────────────────────────────────

// Get all units
app.get('/api/units', (req, res) => {
    const db = getDb();
    const units = db.prepare('SELECT * FROM units ORDER BY sort_order').all();
    db.close();
    res.json(units);
});

// Get topics for a unit
app.get('/api/units/:id/topics', (req, res) => {
    const db = getDb();
    const topics = db.prepare('SELECT * FROM topics WHERE unit_id = ? ORDER BY sort_order').all(req.params.id);
    db.close();
    res.json(topics);
});

// Get questions for a topic
app.get('/api/topics/:id/questions', (req, res) => {
    const db = getDb();
    const questions = db.prepare('SELECT * FROM questions WHERE topic_id = ? ORDER BY id').all(req.params.id);
    db.close();
    res.json(questions);
});

// Get all data (for initial load)
app.get('/api/all', (req, res) => {
    const db = getDb();
    const units = db.prepare('SELECT * FROM units ORDER BY sort_order').all();
    for (const unit of units) {
        unit.topics = db.prepare('SELECT * FROM topics WHERE unit_id = ? ORDER BY sort_order').all(unit.id);
        for (const topic of unit.topics) {
            topic.questions = db.prepare('SELECT * FROM questions WHERE topic_id = ? ORDER BY id').all(topic.id);
        }
    }
    db.close();
    res.json(units);
});

// Run JavaScript code (sandboxed)
app.post('/api/run-code', (req, res) => {
    const { code, lang } = req.body;
    if (!code) return res.status(400).json({ error: 'No code provided' });

    if (lang === 'javascript') {
        try {
            // Capture console.log output
            let output = [];
            const sandbox = {
                console: {
                    log: (...args) => output.push(args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ')),
                    error: (...args) => output.push('Error: ' + args.join(' ')),
                    warn: (...args) => output.push('Warning: ' + args.join(' ')),
                },
                setTimeout: () => { },
                setInterval: () => { },
                Math, Date, JSON, parseInt, parseFloat, isNaN, isFinite,
                Array, Object, String, Number, Boolean, RegExp, Map, Set,
            };

            const fn = new Function(...Object.keys(sandbox), code);
            fn(...Object.values(sandbox));
            res.json({ output: output.join('\n'), error: null });
        } catch (e) {
            res.json({ output: '', error: e.message });
        }
    } else if (lang === 'php') {
        try {
            // Basic PHP Simulator via JS Translation
            let jsCode = code.replace(/<\?php/gi, '').replace(/\?>/gi, '').trim();
            // Convert simple variables: $var -> var_
            jsCode = jsCode.replace(/\$([a-zA-Z_\x7f-\xff][a-zA-Z0-9_\x7f-\xff]*)/g, 'var_$1');
            // Convert echo and print to console.log
            jsCode = jsCode.replace(/(?:echo|print)\s+([^;]+);/gi, 'console.log($1);');
            
            let output = [];
            const sandbox = {
                console: {
                    log: (...args) => output.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
                    error: (...args) => output.push('Error: ' + args.join(' ')),
                    warn: (...args) => output.push('Warning: ' + args.join(' ')),
                }
            };

            const fn = new Function(...Object.keys(sandbox), jsCode);
            fn(...Object.values(sandbox));
            
            res.json({ output: output.join('\n') || 'PHP Executed (No output)', error: null });
        } catch (e) {
            res.json({ output: '', error: 'PHP Simulator Error: ' + e.message + '\\n(Note: This is a basic JS-based simulation)' });
        }
    } else {
        // For HTML/CSS, return as-is (rendered in iframe on frontend)
        res.json({ output: code, error: null, type: 'html' });
    }
});

// Fallback to index.html for SPA
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`✅ Learning Platform running at http://localhost:${PORT}`);
});
