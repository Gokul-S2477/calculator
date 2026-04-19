const express = require('express');
const cors = require('cors');
const { evaluate } = require('mathjs');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-memory calculation history (last 50 entries)
let history = [];

// POST /api/calculate
app.post('/api/calculate', (req, res) => {
  const { expression } = req.body;

  if (!expression || typeof expression !== 'string') {
    return res.status(400).json({ error: 'Invalid expression provided.' });
  }

  try {
    const result = evaluate(expression);

    if (typeof result === 'function' || typeof result === 'object') {
      return res.status(400).json({ error: 'Invalid expression.' });
    }

    const entry = {
      id: Date.now(),
      expression,
      result: String(result),
      timestamp: new Date().toISOString(),
    };

    history.unshift(entry);
    if (history.length > 50) history.pop();

    return res.json({ result: String(result), entry });
  } catch (err) {
    return res.status(400).json({ error: 'Math Error: ' + err.message });
  }
});

// GET /api/history
app.get('/api/history', (req, res) => {
  res.json({ history });
});

// DELETE /api/history  — clear all history
app.delete('/api/history', (req, res) => {
  history = [];
  res.json({ message: 'History cleared.' });
});

app.listen(PORT, () => {
  console.log(`✅ Calculator API running at http://localhost:${PORT}`);
});
