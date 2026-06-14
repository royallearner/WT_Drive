const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '..', '..', 'data', 'learning.db');
const SEED_PATH = path.join(__dirname, '..', '..', 'data', 'seed_data.json');

function getDb() {
    const db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    return db;
}

function initDb() {
    // Check if data dir exists
    const dataDir = path.dirname(DB_PATH);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }

    const db = getDb();

    // Create tables
    db.exec(`
    CREATE TABLE IF NOT EXISTS units (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      unit_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0,
      FOREIGN KEY (unit_id) REFERENCES units(id)
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER NOT NULL,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      code_example TEXT DEFAULT '',
      code_lang TEXT DEFAULT 'html',
      FOREIGN KEY (topic_id) REFERENCES topics(id)
    );


  `);

    // Check if already seeded
    const count = db.prepare('SELECT COUNT(*) as c FROM units').get();
    if (count.c > 0) {
        db.close();
        return;
    }

    // Seed from JSON
    if (!fs.existsSync(SEED_PATH)) {
        console.error('seed_data.json not found! Run seed generation first.');
        db.close();
        return;
    }

    const units = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));

    const insertUnit = db.prepare('INSERT INTO units (name, sort_order) VALUES (?, ?)');
    const insertTopic = db.prepare('INSERT INTO topics (unit_id, name, sort_order) VALUES (?, ?, ?)');
    const insertQuestion = db.prepare('INSERT INTO questions (topic_id, question, answer, code_example, code_lang) VALUES (?, ?, ?, ?, ?)');

    const seedAll = db.transaction(() => {
        for (const unit of units) {
            const uResult = insertUnit.run(unit.name, unit.id);
            const unitId = uResult.lastInsertRowid;

            for (const topic of unit.topics) {
                const tResult = insertTopic.run(unitId, topic.name, topic.id);
                const topicId = tResult.lastInsertRowid;

                for (const q of topic.questions) {
                    insertQuestion.run(
                        topicId,
                        q.text,
                        q.answer || '',
                        q.code || '',
                        q.code_lang || 'html'
                    );
                }
            }
        }
    });

    seedAll();
    console.log(`Seeded ${units.length} units into database.`);
    db.close();
}

module.exports = { getDb, initDb };
