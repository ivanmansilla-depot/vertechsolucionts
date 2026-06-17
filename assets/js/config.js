'use strict';

/* Config global + helpers compartidos (se carga en todas las páginas). */
window.PC = window.PC || {};

/* Emisor fijo de la orden de compra (datos tomados de la OC original). */
PC.emisor = {
  marca: 'EVERTECH SOLUTIONS',
  razonSocial: 'Inversiones BS Spa',
  giro: 'Venta al por menor y mayor de computadores, equipo periférico, programas informáticos y equipo de telecomunicaciones.',
  rut: '77.337.511-9',
  direccion: 'San Sebastián 2750, Of 603, Las Condes, Santiago.',
  web: 'evertechsolutions.cl',
};

PC.config = {
  appName: 'Evertech Solutions',
  appSuite: 'Órdenes de Compra',
  ivaRate: 0.19,
  currency: 'CLP',
  locale: 'es-CL',
  demoUser: 'gabriela',
  demoPass: 'gabriela123',
  sessionKey: 'pc_session',
  themeKey: 'pc_theme',
};

/* --- Formato --- */
PC.fmtCLP = (n) =>
  new Intl.NumberFormat(PC.config.locale, {
    style: 'currency', currency: PC.config.currency, maximumFractionDigits: 0,
  }).format(Math.round(Number(n) || 0));

PC.fmtNum = (n) =>
  new Intl.NumberFormat(PC.config.locale, { maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0));

PC.fmtDate = (iso) => {
  if (!iso) return '—';
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.toLocaleDateString(PC.config.locale, { day: '2-digit', month: 'long', year: 'numeric' });
};

PC.todayISO = () => {
  const d = new Date(); const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

PC.toNumber = (v) => {
  if (typeof v === 'number') return v;
  if (!v) return 0;
  const clean = String(v).replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  const n = parseFloat(clean);
  return Number.isFinite(n) ? n : 0;
};

PC.uid = () => 'oc_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* Código interno: EVT-OC-<numero>-<yymmdd> */
PC.codigoInterno = (numeroOC, fechaISO) => {
  const m = String(fechaISO || PC.todayISO()).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const stamp = m ? m[1].slice(2) + m[2] + m[3] : '000000';
  const num = String(numeroOC || '000').padStart(3, '0');
  return `EVT-OC-${num}-${stamp}`;
};

PC.calcTotales = (productos) => {
  const subtotal = (productos || []).reduce(
    (acc, p) => acc + PC.toNumber(p.cantidad) * PC.toNumber(p.precioUnitario), 0);
  const iva = Math.round(subtotal * PC.config.ivaRate);
  return { subtotal: Math.round(subtotal), iva, total: Math.round(subtotal) + iva };
};

/* --- Toast --- */
PC.toast = (msg, kind = 'info') => {
  let wrap = document.getElementById('toast');
  if (!wrap) { wrap = document.createElement('div'); wrap.id = 'toast'; document.body.appendChild(wrap); }
  const el = document.createElement('div');
  el.className = 'toast' + (kind === 'ok' ? ' ok' : '');
  el.innerHTML =
    (kind === 'ok'
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="#C2A878" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#C2A878" stroke-width="2"/></svg>') +
    `<span>${msg}</span>`;
  wrap.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 300); }, 2600);
};

/* --- Tema (modo oscuro opcional) --- */
PC.applyTheme = () => {
  const t = localStorage.getItem(PC.config.themeKey) || 'light';
  document.documentElement.classList.toggle('dark', t === 'dark');
};
PC.toggleTheme = () => {
  const dark = !document.documentElement.classList.contains('dark');
  document.documentElement.classList.toggle('dark', dark);
  localStorage.setItem(PC.config.themeKey, dark ? 'dark' : 'light');
};
PC.applyTheme();
