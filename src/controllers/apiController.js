const { getDb } = require('../config/database');

exports.getAllUnits = (req, res) => {
    const db = getDb();
    const units = db.prepare('SELECT * FROM units ORDER BY sort_order').all();
    db.close();
    res.json(units);
};

exports.getTopicsByUnit = (req, res) => {
    const db = getDb();
    const topics = db.prepare('SELECT * FROM topics WHERE unit_id = ? ORDER BY sort_order').all(req.params.id);
    db.close();
    res.json(topics);
};

exports.getQuestionsByTopic = (req, res) => {
    const db = getDb();
    const questions = db.prepare('SELECT * FROM questions WHERE topic_id = ? ORDER BY id').all(req.params.id);
    db.close();
    res.json(questions);
};

exports.getAllData = (req, res) => {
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
};

exports.runCode = (req, res) => {
    const { code, lang } = req.body;
    if (!code) return res.status(400).json({ error: 'No code provided' });

    if (lang === 'javascript') {
        try {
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
            let jsCode = code.replace(/<\?php/gi, '').replace(/\?>/gi, '').trim();
            jsCode = jsCode.replace(/\$([a-zA-Z_\x7f-\xff][a-zA-Z0-9_\x7f-\xff]*)/g, 'var_$1');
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
        res.json({ output: code, error: null, type: 'html' });
    }
};

