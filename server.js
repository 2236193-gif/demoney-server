const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Proxy: GET client info
app.get('/mono/client', async (req, res) => {
  const token = req.headers['x-token'];
  if (!token) return res.status(400).json({ error: 'No token' });
  try {
    const r = await fetch('https://api.monobank.ua/personal/client-info', {
      headers: { 'X-Token': token }
    });
    const data = await r.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Proxy: GET transactions
app.get('/mono/transactions/:account', async (req, res) => {
  const token = req.headers['x-token'];
  const { account } = req.params;
  const from = req.query.from || Math.floor(Date.now()/1000) - 30*24*3600;
  const to = req.query.to || Math.floor(Date.now()/1000);
  if (!token) return res.status(400).json({ error: 'No token' });
  try {
    const r = await fetch(`https://api.monobank.ua/personal/statement/${account}/${from}/${to}`, {
      headers: { 'X-Token': token }
    });
    const data = await r.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/health', (_, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`MoneyFlow proxy running on ${PORT}`));
