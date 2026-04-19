const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors()); 
app.use(express.json()); 

// DATABASE CONNECTION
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
  console.log('✅ Connected to the Database!');
});

// CREATE (Modified to match Frontend: removed category)
app.post('/add', (req, res) => {
  const { description, amount } = req.body;
  const sql = "INSERT INTO expenses (description, amount) VALUES (?, ?)";
  
  db.query(sql, [description, amount], (err, result) => {
    if (err) {
      console.error("MYSQL ERROR:", err); // This will now show in Railway logs
      return res.status(500).json(err);
    }
    return res.json({ message: "Expense added!", id: result.insertId });
  });
});

// READ
app.get('/expenses', (req, res) => {
  const sql = "SELECT * FROM expenses ORDER BY id DESC";
  db.query(sql, (err, data) => {
    if (err) return res.status(500).json(err);
    return res.json(data);
  });
});

// DELETE
app.delete('/delete/:id', (req, res) => {
  const id = req.params.id;
  const sql = "DELETE FROM expenses WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json(err);
    return res.json({ message: "Expense deleted!" });
  });
});

const PORT = process.env.PORT || 8080; // Railway uses 8080 usually
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
