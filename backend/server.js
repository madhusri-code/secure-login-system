const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const db = require("./database"); // Links to your working database.js file

const app = express();

// Middleware to parse incoming JSON payloads
app.use(express.json());
app.use(cors());

// Base Route
app.get("/", (req, res) => {
    res.send("Server running securely...");
});

// Secure Registration Endpoint
app.post("/api/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ error: "All fields are required." });
        }

        // Hash the password securely using bcrypt
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Parameterized SQL query to defend against SQL Injection
        const query = `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`;
        
        db.run(query, [username, email, hashedPassword], function (err) {
            if (err) {
                return res.status(400).json({ error: "Username or Email already registered." });
            }
            res.status(201).json({ 
                message: "User registered securely!", 
                userId: this.lastID 
            });
        });

    } catch (error) {
        res.status(500).json({ error: "Internal server error." });
    }
});
// Secure Login Endpoint
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required." });
        }

        // 1. Look up user by email using a parameterized query (SQL Injection Defense)
        const query = `SELECT * FROM users WHERE email = ?`;
        db.get(query, [email], async (err, user) => {
            if (err) {
                return res.status(500).json({ error: "Database error." });
            }

            // 2. Defensive check: If email doesn't exist, stop here
            if (!user) {
                return res.status(401).json({ error: "Invalid email or password." });
            }

            // 3. Compare hashed password
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json({ error: "Invalid email or password." });
            }

            // Success response
            res.status(200).json({
                message: "Login successful!",
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email
                }
            });
        });

    } catch (error) {
        res.status(500).json({ error: "Internal server error." });
    }
});
// Start Server
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});