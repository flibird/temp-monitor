const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const Database = require('better-sqlite3');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const USERNAME = 'admin';
const PASSWORD = 'temp2024';

function authMiddleware(req, res, next) {
  const token = req.headers.authorization;
  if (!token || token !== 'Bearer valid-token') {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === USERNAME && password === PASSWORD) {
    res.json({ token: 'valid-token', username });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

const db = new Database(path.join(__dirname, 'temp.db'));
db.exec('CREATE TABLE IF NOT EXISTS temps (id INTEGER PRIMARY KEY AUTOINCREMENT, temp REAL, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)');

app.get('/api/temps', authMiddleware, (req, res) => {
  const { start, end } = req.query;
  let query = 'SELECT temp, timestamp FROM temps';
  const params = [];
  if (start && end) {
    query += ' WHERE timestamp BETWEEN ? AND ?';
    params.push(start, end);
  }
  query += ' ORDER BY timestamp ASC';
  const stmt = db.prepare(query);
  const rows = params.length ? stmt.all(...params) : stmt.all();
  res.json(rows);
});

let currentTemp = 25;
let trend = 0.1;

setInterval(() => {
  trend += (Math.random() - 0.5) * 0.2;
  trend = Math.max(-0.5, Math.min(0.5, trend));
  currentTemp += trend + (Math.random() - 0.5) * 0.3;
  currentTemp = Math.max(18, Math.min(35, currentTemp));
  
  const time = new Date().toISOString();
  db.prepare('INSERT INTO temps (temp, timestamp) VALUES (?, ?)').run(currentTemp.toFixed(1), time);
  
  io.emit('temperature', {
    temp: currentTemp.toFixed(1),
    time: new Date().toLocaleTimeString()
  });
}, 1000);

io.on('connection', (socket) => {
  socket.emit('init', { temp: currentTemp.toFixed(1) });
});

const PORT = 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${PORT}`);
});
