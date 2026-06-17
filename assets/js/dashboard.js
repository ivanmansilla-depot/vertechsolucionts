'use strict';

PC.auth.requireAuth();

let ALL = [];

document.addEventListener('DOMContentLoaded', async () => {
  bindShell();
  await load();
});

function bindShell() {
  const sess = PC.auth.session();
  if (sess) document.getElementById('whoami').textContent = sess.user;
  document.getElementById('logoutBtn').addEventListener('click', () => PC.auth.logout());

  ['fNum', 'fContacto', 'fFecha'].forEach((id) =>
    document.getElementById(id).addEventListener('input', render));
  document.getElementById('clearFilters').addEventListener('click', () => {
    fNum.value = fContacto.value = fFecha.value = '';
    render();
  });
}

async function load() {
  ALL = await PC.store.listarOrdenes();
  ALL.sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '') || (b.creadoEn || '').localeCompare(a.creadoEn || ''));
  renderKPIs();
  render();
}

function renderKPIs() {
  const totalOrdenes = ALL.length;
  const totalVentas = ALL.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const totalIVA = ALL.reduce((s, o) => s + (Number(o.iva) || 0), 0);
  const ultima = ALL[0];
  document.getElementById('kpiOrdenes').textContent = PC.fmtNum(totalOrdenes);
  document.getElementById('kpiVentas').textContent = PC.fmtCLP(totalVentas);
  document.getElementById('kpiIVA').textContent = PC.fmtCLP(totalIVA);
  document.getElementById('kpiUltima').textContent = ultima ? `N° ${ultima.numeroOC}` : '—';
  document.getElementById('kpiUltimaSub').textContent = ultima ? PC.fmtDate(ultima.fecha) : 'Sin órdenes';
}

function applyFilters() {
  const n = fNum.value.trim().toLowerCase();
  const c = fContacto.value.trim().toLowerCase();
  const f = fFecha.value;
  return ALL.filter((o) => {
    if (n && !String(o.numeroOC).toLowerCase().includes(n)) return false;
    if (c && !String(o.contacto || '').toLowerCase().includes(c)) return false;
    if (f && o.fecha !== f) return false;
    return true;
  });
}

function render() {
  const rows = applyFilters();
  const tbody = document.getElementById('tbody');
  const empty = document.getElementById('emptyState');
  document.getElementById('rowCount').textContent = `${rows.length} de ${ALL.length}`;

  if (!rows.length) { tbody.innerHTML = ''; empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');

  tbody.innerHTML = rows.map((o) => {
    const items = (o.productos || []).length;
    return `
      <tr class="border-b border-line dark:border-ink-500/40 hover:bg-cream/70 dark:hover:bg-ink-600/40 transition-colors">
        <td class="px-4 py-3"><span class="tabular font-mono text-sm font-semibold text-ink dark:text-white">${o.numeroOC}</span>
          <div class="text-[11px] text-gold-deep font-mono mt-0.5">${o.codigoInterno || ''}</div></td>
        <td class="px-4 py-3">
          <div class="font-medium text-ink dark:text-slate-100">${esc(o.contacto || '—')}</div>
          <div class="text-xs text-slate-400">${esc(o.email || '')}</div>
        </td>
        <td class="px-4 py-3 text-sm text-slate-500 dark:text-slate-300 max-w-[220px] truncate" title="${esc(o.enviarA || '')}">${esc(o.enviarA || '—')}</td>
        <td class="px-4 py-3 text-sm text-slate-500 dark:text-slate-300 whitespace-nowrap">${PC.fmtDate(o.fecha)}</td>
        <td class="px-4 py-3 text-center text-sm text-slate-500 dark:text-slate-300 tabular">${items}</td>
        <td class="px-4 py-3 text-right tabular font-mono text-sm text-slate-500 dark:text-slate-300">${PC.fmtCLP(o.subtotal)}</td>
        <td class="px-4 py-3 text-right tabular font-mono text-sm font-bold text-ink dark:text-white">${PC.fmtCLP(o.total)}</td>
        <td class="px-3 py-3">
          <div class="flex items-center justify-end gap-1">
            <button title="PDF" data-pdf="${o.id}" class="act">${ic('pdf')}</button>
            <button title="Editar" data-edit="${o.id}" class="act">${ic('edit')}</button>
            <button title="Eliminar" data-del="${o.id}" class="act act-danger">${ic('trash')}</button>
          </div>
        </td>
      </tr>`;
  }).join('');

  tbody.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => (window.location.href = `/orden?id=${b.dataset.edit}`)));
  tbody.querySelectorAll('[data-pdf]').forEach((b) =>
    b.addEventListener('click', async () => { await PC.pdf.generar(ALL.find((o) => o.id === b.dataset.pdf)); }));
  tbody.querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', () => confirmDelete(b.dataset.del)));
}

function confirmDelete(id) {
  const o = ALL.find((x) => x.id === id);
  const modal = document.getElementById('delModal');
  document.getElementById('delName').textContent = `OC N° ${o.numeroOC} · ${o.contacto || ''}`;
  modal.classList.remove('hidden'); modal.classList.add('flex');
  const close = () => { modal.classList.add('hidden'); modal.classList.remove('flex'); };
  document.getElementById('delCancel').onclick = close;
  document.getElementById('delConfirm').onclick = async () => {
    await PC.store.eliminarOrden(id); close();
    PC.toast('Orden eliminada', 'ok'); await load();
  };
}

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function ic(name) {
  const p = {
    pdf: '<path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v5h5"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="M14 5l4 4"/>',
    trash: '<path d="M5 7h14M9 7V5h6v2M6 7l1 13h10l1-13"/>',
  }[name];
  return `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
}
