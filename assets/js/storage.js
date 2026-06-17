'use strict';

/* Data layer with the five required functions:
   crearOrden, editarOrden, eliminarOrden, listarOrdenes, obtenerOrden.

   Mode is auto-detected:
   - 'api'   → Express server is up and data/ordenes.json is writable  (npm run dev)
   - 'local' → static hosting (e.g. Vercel) → persists in localStorage, seeded from /data/ordenes.json
*/
window.PC = window.PC || {};

PC.store = (() => {
  const LS_KEY = 'pc_ordenes';
  const API = '/api';
  let mode = null;

  async function detectMode() {
    if (mode) return mode;
    try {
      const r = await fetch(`${API}/health`, { cache: 'no-store' });
      if (r.ok) {
        const j = await r.json();
        mode = j.writable ? 'api' : 'local';
      } else {
        mode = 'local';
      }
    } catch {
      mode = 'local';
    }
    if (mode === 'local') await seedLocal();
    return mode;
  }

  async function seedLocal() {
    if (localStorage.getItem(LS_KEY)) return;
    try {
      const r = await fetch('/data/ordenes.json', { cache: 'no-store' });
      const seed = r.ok ? await r.json() : [];
      localStorage.setItem(LS_KEY, JSON.stringify(seed));
    } catch {
      localStorage.setItem(LS_KEY, '[]');
    }
  }

  const readLocal = () => {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch { return []; }
  };
  const writeLocal = (list) => localStorage.setItem(LS_KEY, JSON.stringify(list));

  async function listarOrdenes() {
    if ((await detectMode()) === 'api') {
      const r = await fetch(`${API}/ordenes`, { cache: 'no-store' });
      return r.ok ? r.json() : [];
    }
    return readLocal();
  }

  async function obtenerOrden(id) {
    if ((await detectMode()) === 'api') {
      const r = await fetch(`${API}/ordenes/${id}`);
      return r.ok ? r.json() : null;
    }
    return readLocal().find((o) => o.id === id) || null;
  }

  async function crearOrden(orden) {
    if ((await detectMode()) === 'api') {
      const r = await fetch(`${API}/ordenes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orden),
      });
      return r.json();
    }
    const list = readLocal();
    list.unshift(orden);
    writeLocal(list);
    return orden;
  }

  async function editarOrden(id, patch) {
    if ((await detectMode()) === 'api') {
      const r = await fetch(`${API}/ordenes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      return r.json();
    }
    const list = readLocal();
    const i = list.findIndex((o) => o.id === id);
    if (i === -1) return null;
    list[i] = { ...list[i], ...patch, id };
    writeLocal(list);
    return list[i];
  }

  async function eliminarOrden(id) {
    if ((await detectMode()) === 'api') {
      await fetch(`${API}/ordenes/${id}`, { method: 'DELETE' });
      return true;
    }
    writeLocal(readLocal().filter((o) => o.id !== id));
    return true;
  }

  return { detectMode, listarOrdenes, obtenerOrden, crearOrden, editarOrden, eliminarOrden };
})();
