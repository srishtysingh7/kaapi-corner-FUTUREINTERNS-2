// Kaapi Corner — backend server
// Serves the front-end (index.html / style.css / script.js) and provides
// a small API so the contact form actually saves and can be read back.

require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');

const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || 'change-me';
const DATA_FILE = path.join(__dirname, 'data', 'messages.json');

const app = express();
app.use(express.json());

// ---------- helpers ----------
function readMessages() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    return []; // file doesn't exist yet, or is empty/corrupt
  }
}

function saveMessages(messages) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(messages, null, 2), 'utf-8');
}

function isValidPhone(phone) {
  return /^[+\d][\d\s-]{6,14}$/.test(phone.trim());
}

// ---------- API routes ----------

// POST /api/contact  — the contact form on the site submits here
app.post('/api/contact', (req, res) => {
  const { name, phone, message } = req.body || {};

  if (!name || !name.trim()) {
    return res.status(400).json({ ok: false, error: 'Name is required.' });
  }
  if (!phone || !isValidPhone(phone)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid phone number.' });
  }
  if (!message || !message.trim()) {
    return res.status(400).json({ ok: false, error: 'Message is required.' });
  }

  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    name: name.trim(),
    phone: phone.trim(),
    message: message.trim(),
    receivedAt: new Date().toISOString(),
  };

  const messages = readMessages();
  messages.unshift(entry);
  saveMessages(messages);

  console.log(`New contact message from ${entry.name} (${entry.phone})`);

  res.json({ ok: true, message: `Thanks, ${entry.name}! We\u2019ll get back to you soon.` });
});

// GET /api/messages — simple protected view so the owner can read submissions
// Visit /api/messages?key=YOUR_ADMIN_KEY (set ADMIN_KEY in .env)
app.get('/api/messages', (req, res) => {
  if (req.query.key !== ADMIN_KEY) {
    return res.status(401).json({ ok: false, error: 'Missing or incorrect admin key.' });
  }
  res.json({ ok: true, messages: readMessages() });
});

// health check
app.get('/api/health', (req, res) => res.json({ ok: true, uptime: process.uptime() }));

// ---------- serve the front-end ----------
// index.html / style.css / script.js live one folder up from /server
const FRONTEND_DIR = path.join(__dirname, '..');
app.use(express.static(FRONTEND_DIR));

app.get('/', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Kaapi Corner server running: http://localhost:${PORT}`);
});
