const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("health_wallet.db");

// Create tables if they don't exist
db.serialize(() => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL
    )
  `);

  // Reports table
  db.run(`
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER NOT NULL,
      type TEXT,
      date TEXT,
      vitals TEXT,
      category TEXT,
      file TEXT,
      FOREIGN KEY(owner_id) REFERENCES users(id)
    )
  `);

  // Shared reports table
  db.run(`
    CREATE TABLE IF NOT EXISTS shared_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      report_id INTEGER NOT NULL,
      shared_with INTEGER NOT NULL,
      access TEXT,
      FOREIGN KEY(report_id) REFERENCES reports(id),
      FOREIGN KEY(shared_with) REFERENCES users(id)
    )
  `);

  // Vitals table
  db.run(`
    CREATE TABLE IF NOT EXISTS vitals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER NOT NULL,
      type TEXT,
      value TEXT,
      date TEXT,
      FOREIGN KEY(owner_id) REFERENCES users(id)
    )
  `);
});

module.exports = db;
