const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to SQLite database (it will create auth.db automatically)
const dbPath = path.resolve(__dirname, 'auth.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Error opening database:", err.message);
    } else {
        console.log("Connected to the secure SQLite database.");
        // Create the users table if it doesn't exist yet
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            email TEXT UNIQUE,
            password TEXT
        )`);
    }
});

module.exports = db;