const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'learning.db');
const SEED_PATH = path.join(__dirname, 'seed_data.json');

function fix() {
    if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);
    const db = new Database(DB_PATH);
    
    db.exec(`
        CREATE TABLE units (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, sort_order INTEGER);
        CREATE TABLE topics (id INTEGER PRIMARY KEY AUTOINCREMENT, unit_id INTEGER, name TEXT, sort_order INTEGER, FOREIGN KEY(unit_id) REFERENCES units(id));
        CREATE TABLE questions (id INTEGER PRIMARY KEY AUTOINCREMENT, topic_id INTEGER, question TEXT, answer TEXT, code_example TEXT, code_lang TEXT, FOREIGN KEY(topic_id) REFERENCES topics(id));
    `);

    const units = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
    console.log('Seeding', units.length, 'units');

    const insertUnit = db.prepare('INSERT INTO units (name, sort_order) VALUES (?, ?)');
    const insertTopic = db.prepare('INSERT INTO topics (unit_id, name, sort_order) VALUES (?, ?, ?)');
    const insertQuestion = db.prepare('INSERT INTO questions (topic_id, question, answer, code_example, code_lang) VALUES (?, ?, ?, ?, ?)');

    db.transaction(() => {
        units.forEach(unit => {
            const uRes = insertUnit.run(unit.name, unit.id);
            const unitId = uRes.lastInsertRowid;
            console.log('  Unit:', unit.name, 'ID:', unitId);
            
            if (unit.topics) {
                unit.topics.forEach(topic => {
                    const tRes = insertTopic.run(unitId, topic.name, topic.id);
                    const topicId = tRes.lastInsertRowid;
                    
                    if (topic.questions) {
                        topic.questions.forEach(q => {
                            insertQuestion.run(topicId, q.text, q.answer || '', q.code || '', q.code_lang || 'html');
                        });
                    }
                });
            }
        });
    })();

    const count = db.prepare('SELECT COUNT(*) as c FROM questions').get();
    console.log('Total questions seeded:', count.c);
    db.close();
}

fix();
