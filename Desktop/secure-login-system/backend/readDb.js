const db = require('./database');

db.all("SELECT * FROM users", [], (err, rows) => {
    if (err) {
        console.error(err.message);
        return;
    }
    console.log("--- SECURE USER DATA STORED IN DATABASE ---");
    console.table(rows);
    db.close();
});