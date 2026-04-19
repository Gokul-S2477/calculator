const express = require('express');
const cors = require('cors');
const { evaluate } = require('mathjs');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-memory calculation history (last 50 entries)
let history = [];

// ── Reusable handlers ────────────────────────────────────────────────────────

function handleCalculate(req, res) {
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
}

function handleGetHistory(req, res) {
  res.json({ history });
}

function handleDeleteHistory(req, res) {
  history = [];
  res.json({ message: 'History cleared.' });
}

// ── Routes — respond to BOTH /api/... and /... so any VITE_API_URL works ────

app.post('/api/calculate', handleCalculate);
app.post('/calculate',     handleCalculate);

app.get('/api/history',    handleGetHistory);
app.get('/history',        handleGetHistory);

app.delete('/api/history', handleDeleteHistory);
app.delete('/history',     handleDeleteHistory);

// ── Root health check ────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    name: 'CalcPro API',
    status: 'running',
    version: '1.0.0',
    endpoints: [
      'POST   /api/calculate  (or /calculate)',
      'GET    /api/history    (or /history)',
      'DELETE /api/history    (or /history)',
    ],
  });
});

// ── Suppress browser favicon request ─────────────────────────────────────────
app.get('/favicon.ico', (req, res) => res.status(204).end());

// ── 404 catch-all ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` });
});

app.listen(PORT, () => {
  console.log(`✅ Calculator API running at http://localhost:${PORT}`);
});
