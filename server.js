// 1️⃣ IMPORTS
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const sqlite3 = require("sqlite3").verbose();
const fs = require("fs");

// 2️⃣ APP INIT
const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

const SECRET = "health_wallet_secret";

// 3️⃣ DB INIT
const dbFile = "./healthwallet.db";
const dbExists = fs.existsSync(dbFile);
const db = new sqlite3.Database(dbFile);

if (!dbExists) {
  db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT
    )`);

    // Reports table
    db.run(`CREATE TABLE reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER,
      type TEXT,
      date TEXT,
      vitals TEXT,
      category TEXT,
      file TEXT
    )`);

    // Shared Reports
    db.run(`CREATE TABLE shared_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      report_id INTEGER,
      shared_with INTEGER,
      access TEXT
    )`);

    // Vitals
    db.run(`CREATE TABLE vitals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER,
      type TEXT,
      value TEXT,
      date TEXT
    )`);
  });
}

// 4️⃣ FILE UPLOAD SETUP
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  },
});
const upload = multer({ storage });

// 5️⃣ AUTH MIDDLEWARE
function auth(req, res, next) {
  let token = req.headers.authorization;
  if (!token) return res.status(401).send("No token provided");

  if (token.startsWith("Bearer ")) token = token.slice(7);

  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.status(403).send("Invalid token");
    req.user = user;
    next();
  });
}

// 6️⃣ AUTH OWNER ONLY
function authOwner(req, res, next) {
  if (req.user.role !== "OWNER") return res.status(403).send("Access denied");
  next();
}

// 7️⃣ TEST ROUTE
app.get("/", (req, res) => res.send("Health Wallet Backend Running ✅"));

// 8️⃣ REGISTER
app.post("/register", async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password)
    return res.status(400).send("All fields required");

  const hash = await bcrypt.hash(password, 10);
  db.run(
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
    [name, email, hash, role || "OWNER"],
    (err) => {
      if (err) return res.status(500).send(err.message);
      res.send("User Registered");
    }
  );
});

// 9️⃣ LOGIN
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).send("Email and password required");

  db.get("SELECT * FROM users WHERE email=?", [email], async (err, user) => {
    if (err) return res.status(500).send("DB error");
    if (!user) return res.status(401).send("User not found");

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).send("Wrong password");

    const token = jwt.sign(
      { id: user.id, role: user.role },
      SECRET,
      { expiresIn: "1h" }
    );
    res.json({ token, role: user.role });
  });
});

// 🔟 UPLOAD REPORT (OWNER ONLY)
app.post("/upload", auth, authOwner, upload.single("file"), (req, res) => {
  const { type, date, vitals, category } = req.body;
  if (!req.file) return res.status(400).send("File not uploaded");

  db.run(
    `INSERT INTO reports (owner_id, type, date, vitals, category, file)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.user.id, type, date, vitals, category, req.file.filename],
    (err) => {
      if (err) return res.status(500).send("DB error");
      res.send("Report Uploaded");
    }
  );
});

// 1️⃣1️⃣ GET REPORTS
app.get("/reports", auth, (req, res) => {
  db.all(
    `
    SELECT * FROM reports WHERE owner_id=?
    UNION
    SELECT r.* FROM reports r
    JOIN shared_reports s ON r.id = s.report_id
    WHERE s.shared_with=?
    `,
    [req.user.id, req.user.id],
    (err, rows) => {
      if (err) return res.status(500).send("DB error");
      res.json(Array.isArray(rows) ? rows : []);
    }
  );
});

// 1️⃣2️⃣ DOWNLOAD REPORT
app.get("/download/:file", auth, (req, res) => {
  res.download(`uploads/${req.params.file}`);
});

// 1️⃣3️⃣ SHARE REPORT (OWNER ONLY)
app.post("/share", auth, authOwner, (req, res) => {
  const { report_id, shared_with, access } = req.body;
  db.run(
    `INSERT INTO shared_reports (report_id, shared_with, access)
     VALUES (?, ?, ?)`,
    [report_id, shared_with, access || "READ"],
    (err) => {
      if (err) return res.status(500).send("DB error");
      res.send("Report Shared");
    }
  );
});

// 1️⃣4️⃣ ADD VITALS (OWNER ONLY)
app.post("/vitals", auth, authOwner, (req, res) => {
  const { type, value, date } = req.body;
  if (!type || !value || !date) return res.status(400).send("All fields required");

  db.run(
    `INSERT INTO vitals (owner_id, type, value, date)
     VALUES (?, ?, ?, ?)`,
    [req.user.id, type, value, date],
    (err) => {
      if (err) return res.status(500).send("DB error");
      res.send("Vitals Added");
    }
  );
});

// 1️⃣5️⃣ START SERVER
app.listen(5000, () => console.log("Backend running on 5000"));
