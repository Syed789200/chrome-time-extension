const express = require('express');
const cors = require('cors');
const path = require('path');
const Database = require('./database');
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const db = new Database('time_data.db');

// API Routes
app.get('/api/time/:site', async (req, res) => {
  try {
    const data = await db.getTimeData(req.params.site);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/time/:site', async (req, res) => {
  try {
    await db.updateTimeData(req.params.site, req.body);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/dashboard', async (req, res) => {
  try {
    db.db.all('SELECT * FROM time_data ORDER BY total_time DESC', (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.listen(port, () => {
  console.log(`🚀 Server + Dashboard: http://localhost:${port}`);
});
