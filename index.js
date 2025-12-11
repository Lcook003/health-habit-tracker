const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();

//connection
const pool = mysql.createPool({
  host: process.env.HEALTH_HOST || 'localhost',
  user: process.env.HEALTH_USER || 'health_app',
  password: process.env.HEALTH_PASSWORD || 'qwertyuiop',
  database: process.env.HEALTH_DATABASE || 'health'
});

// Express config
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true })); 

// error wrappper
function asyncHandler(fn) {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// routes

// Home
app.get('/', (req, res) => {
  res.render('home');
});

// About
app.get('/about', (req, res) => {
  res.render('about');
});

// Lists habits
app.get('/habits', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM habits ORDER BY created_at DESC');
  res.render('habits', { habits: rows });
}));

// New habit form
app.get('/habits/new', (req, res) => {
  res.render('habit_new', { error: null });
});

// Handle new habit
app.post('/habits/new', asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  if (!name || name.trim() === '') {
    return res.render('habit_new', { error: 'Habit name is required.' });
  }
  await pool.query('INSERT INTO habits (name, description) VALUES (?, ?)', [
    name.trim(),
    description || null
  ]);
  res.redirect('/habits');
}));

// New log form
app.get('/logs/new', asyncHandler(async (req, res) => {
  const [habits] = await pool.query('SELECT id, name FROM habits ORDER BY name ASC');
  res.render('log_new', { habits, error: null });
}));

// Handle new log
app.post('/logs/new', asyncHandler(async (req, res) => {
  const { habit_id, log_date, notes } = req.body;

  if (!habit_id || !log_date) {
    const [habits] = await pool.query('SELECT id, name FROM habits ORDER BY name ASC');
    return res.render('log_new', {
      habits,
      error: 'You must choose a habit and a date.'
    });
  }

  await pool.query(
    'INSERT INTO habit_logs (habit_id, log_date, notes) VALUES (?, ?, ?)',
    [habit_id, log_date, notes || null]
  );

  res.redirect('/search');
}));

// Search form
app.get('/search', (req, res) => {
  res.render('search');
});

// Search results
app.get('/search/results', asyncHandler(async (req, res) => {
  const { habit_name, from_date, to_date } = req.query;

  let sql = `
    SELECT hl.*, h.name AS habit_name
    FROM habit_logs hl
    JOIN habits h ON hl.habit_id = h.id
    WHERE 1=1
  `;
  const params = [];

  if (habit_name && habit_name.trim() !== '') {
    sql += ' AND h.name LIKE ?';
    params.push('%' + habit_name.trim() + '%');
  }

  if (from_date) {
    sql += ' AND hl.log_date >= ?';
    params.push(from_date);
  }

  if (to_date) {
    sql += ' AND hl.log_date <= ?';
    params.push(to_date);
  }

  sql += ' ORDER BY hl.log_date DESC';

  const [rows] = await pool.query(sql, params);
  res.render('search_results', { logs: rows });
}));

// Basic error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Something went wrong.');
});

// Start server on port 8000
const PORT = 8000;
app.listen(PORT, () => {
  console.log(`Health Habit Tracker running on http://localhost:${PORT}`);
});
