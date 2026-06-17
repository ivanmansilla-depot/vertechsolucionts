'use strict';

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const ROOT = path.join(__dirname, '..');
const DATA_FILE = path.join(ROOT, 'data', 'ordenes.json');

app.use(express.json({ limit: '1mb' }));

// --- Static assets ---
app.use('/assets', express.static(path.join(ROOT, 'assets')));
app.use('/data', express.static(path.join(ROOT, 'data')));
app.use('/public', express.static(path.join(ROOT, 'public')));

// --- Data helpers ---
function readData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeData(list) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf8');
}

// Detect whether the data file is writable (false on read-only hosts like serverless).
function isWritable() {
  try {
    fs.accessSync(DATA_FILE, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

// --- API ---
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, writable: isWritable(), mode: isWritable() ? 'api' : 'local' });
});

app.get('/api/ordenes', (_req, res) => {
  res.json(readData());
});

app.get('/api/ordenes/:id', (req, res) => {
  const orden = readData().find((o) => o.id === req.params.id);
  if (!orden) return res.status(404).json({ error: 'Orden no encontrada' });
  res.json(orden);
});

app.post('/api/ordenes', (req, res) => {
  const list = readData();
  const orden = { ...req.body };
  if (!orden.id) orden.id = 'oc_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  list.unshift(orden);
  writeData(list);
  res.status(201).json(orden);
});

app.put('/api/ordenes/:id', (req, res) => {
  const list = readData();
  const idx = list.findIndex((o) => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Orden no encontrada' });
  list[idx] = { ...list[idx], ...req.body, id: req.params.id };
  writeData(list);
  res.json(list[idx]);
});

app.delete('/api/ordenes/:id', (req, res) => {
  const list = readData();
  const next = list.filter((o) => o.id !== req.params.id);
  if (next.length === list.length) return res.status(404).json({ error: 'Orden no encontrada' });
  writeData(next);
  res.json({ ok: true });
});

// --- Clean URLs (mirror vercel.json so dev and prod behave the same) ---
const pages = { '/': 'index.html', '/login': 'login.html', '/dashboard': 'dashboard.html', '/orden': 'orden.html' };
Object.entries(pages).forEach(([route, file]) => {
  app.get(route, (_req, res) => res.sendFile(path.join(ROOT, 'public', file)));
});

app.use((_req, res) => res.status(404).sendFile(path.join(ROOT, 'public', 'index.html')));

app.listen(PORT, () => {
  console.log(`\n  Evertech Solutions · Órdenes de Compra  →  http://localhost:${PORT}`);
  console.log(`  Persistencia: data/ordenes.json (${isWritable() ? 'escritura habilitada' : 'solo lectura'})\n`);
});
