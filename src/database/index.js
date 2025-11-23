// SQLite database helpers
const path = require('path');
const Database = require('better-sqlite3');

// Initialize the database and create required tables
function initDb() {
  const dbPath = path.join(__dirname, '..', '..', 'data.sqlite');
  const db = new Database(dbPath);

  db.prepare(
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      tag TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`
  ).run();

  db.prepare(
    `CREATE TABLE IF NOT EXISTS guild_settings (
      guild_id TEXT PRIMARY KEY,
      prefix TEXT,
      locale TEXT
    )`
  ).run();

  return db;
}

// Insert or update a user
function upsertUser(db, user) {
  const statement = db.prepare(
    `INSERT INTO users (id, tag, created_at) VALUES (@id, @tag, @created_at)
     ON CONFLICT(id) DO UPDATE SET tag = excluded.tag`
  );

  statement.run({
    id: user.id,
    tag: user.tag,
    created_at: new Date().toISOString()
  });
}

// Fetch a user by id
function getUser(db, id) {
  const statement = db.prepare('SELECT * FROM users WHERE id = ?');
  return statement.get(id);
}

module.exports = {
  initDb,
  upsertUser,
  getUser
};
