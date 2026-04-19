const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors()); // Lets your frontend talk to your backend
app.use(express.json()); // Lets the server read data sent in JSON format

// 1. DATABASE CONNECTION
// 1. We check if there is a Cloud URL (from Railway)
// 2. If not, we use your local settings as a backup
const db = mysql.createConnection(process.env.MYSQL_URL || {
  host: 'localhost',
  user: 'root',
  password: 'root123', 
  database: 'expense_tracker'
});

db.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err);
    return;
  }
  console.log('✅ Connected to the Database (Cloud or Local)!');
});

// 2. CREATE (Add an expense)
app.post('/add', (req, res) => {
  const { description, amount, category } = req.body;
  const sql = "INSERT INTO expenses (description, amount, category) VALUES (?, ?, ?)";
  
  db.query(sql, [description, amount, category], (err, result) => {
    if (err) return res.status(500).json(err);
    return res.json({ message: "Expense added!", id: result.insertId });
  });
});

// 3. READ (Get all expenses)
app.get('/expenses', (req, res) => {
  const sql = "SELECT * FROM expenses ORDER BY id DESC";
  db.query(sql, (err, data) => {
    if (err) return res.status(500).json(err);
    return res.json(data);
  });
});

// 4. DELETE (Remove an expense)
app.delete('/delete/:id', (req, res) => {
  const id = req.params.id;
  const sql = "DELETE FROM expenses WHERE id = ?";
  
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json(err);
    return res.json({ message: "Expense deleted!" });
  });
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});