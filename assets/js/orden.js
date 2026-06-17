'use strict';

PC.auth.requireAuth();

let editId = null;

document.addEventListener('DOMContentLoaded', async () => {
  document.getElementById('logoutBtn').addEventListener('click', () => PC.auth.logout());
  document.getElementById('themeBtn').addEventListener('click', PC.toggleTheme);

  editId = new URLSearchParams(location.search).get('id');

  document.getElementById('addRow').addEventListener('click', () => addRow());
  document.getElementById('saveBtn').addEventListener('click', save);
  document.getElementById('pdfBtn').addEventListener('click', exportPdf);

  if (editId) {
    const o = await PC.store.obtenerOrden(editId);
    if (!o) { PC.toast('Orden no encontrada'); setTimeout(() => (location.href = '/dashboard'), 800); return; }
    fillForm(o);
  } else {
    document.getElementById('fecha').value = PC.todayISO();
    addRow();
    suggestNextNumber();
  }
  recalc();
});

async function suggestNextNumber() {
  const all = await PC.store.listarOrdenes();
  const max = all.reduce((m, o) => Math.max(m, parseInt(o.numeroOC, 10) || 0), 0);
  document.getElementById('numeroOC').value = String(max + 1).padStart(3, '0');
}

function fillForm(o) {
  document.getElementById('pageTitle').textContent = `Editar OC N° ${o.numeroOC}`;
  document.getElementById('numeroOC').value = o.numeroOC || '';
  document.getElementById('fecha').value = o.fecha || PC.todayISO();
  document.getElementById('observaciones').value = o.observaciones || '';
  document.getElementById('enviarA').value = o.enviarA || '';
  document.getElementById('contacto').value = o.contacto || '';
  document.getElementById('email').value = o.email || '';
  document.getElementById('telefono').value = o.telefono || '';
  document.getElementById('rows').innerHTML = '';
  (o.productos || []).forEach(addRow);
  if (!(o.productos || []).length) addRow();
}

function addRow(p = {}) {
  const tr = document.getElementById('rowTpl').content.cloneNode(true).querySelector('tr');
  tr.querySelector('[name=cantidad]').value = p.cantidad ?? 1;
  tr.querySelector('[name=descripcion]').value = p.descripcion ?? '';
  tr.querySelector('[name=marca]').value = p.marca ?? '';
  tr.querySelector('[name=partNumber]').value = p.partNumber ?? '';
  tr.querySelector('[name=sku]').value = p.sku ?? '';
  tr.querySelector('[name=precioUnitario]').value = p.precioUnitario ?? '';
  tr.querySelectorAll('input').forEach((i) => i.addEventListener('input', recalc));
  tr.querySelector('[data-remove]').addEventListener('click', () => { tr.remove(); recalc(); });
  document.getElementById('rows').appendChild(tr);
  recalc();
}

function gatherRows() {
  return [...document.querySelectorAll('#rows tr')].map((tr) => ({
    cantidad: PC.toNumber(tr.querySelector('[name=cantidad]').value),
    descripcion: tr.querySelector('[name=descripcion]').value.trim(),
    marca: tr.querySelector('[name=marca]').value.trim(),
    partNumber: tr.querySelector('[name=partNumber]').value.trim(),
    sku: tr.querySelector('[name=sku]').value.trim(),
    precioUnitario: PC.toNumber(tr.querySelector('[name=precioUnitario]').value),
  }));
}

function recalc() {
  document.querySelectorAll('#rows tr').forEach((tr) => {
    const cant = PC.toNumber(tr.querySelector('[name=cantidad]').value);
    const pu = PC.toNumber(tr.querySelector('[name=precioUnitario]').value);
    tr.querySelector('[data-linetotal]').textContent = PC.fmtCLP(cant * pu);
  });
  const t = PC.calcTotales(gatherRows());
  document.getElementById('subtotal').textContent = PC.fmtCLP(t.subtotal);
  document.getElementById('iva').textContent = PC.fmtCLP(t.iva);
  document.getElementById('total').textContent = PC.fmtCLP(t.total);
}

function buildOrden() {
  const productos = gatherRows().filter((p) => p.descripcion || p.precioUnitario);
  const t = PC.calcTotales(productos);
  const numeroOC = document.getElementById('numeroOC').value.trim();
  const fecha = document.getElementById('fecha').value || PC.todayISO();
  return {
    id: editId || PC.uid(),
    numeroOC, fecha,
    codigoInterno: PC.codigoInterno(numeroOC, fecha),
    enviarA: document.getElementById('enviarA').value.trim(),
    contacto: document.getElementById('contacto').value.trim(),
    email: document.getElementById('email').value.trim(),
    telefono: document.getElementById('telefono').value.trim(),
    observaciones: document.getElementById('observaciones').value.trim(),
    productos,
    subtotal: t.subtotal, iva: t.iva, total: t.total,
    creadoEn: new Date().toISOString(),
    actualizadoEn: new Date().toISOString(),
  };
}

function validate(o) {
  if (!o.numeroOC) return 'Indica el número de OC.';
  if (!o.productos.length) return 'Agrega al menos un producto con precio.';
  return null;
}

async function save() {
  const o = buildOrden();
  const problem = validate(o);
  if (problem) { PC.toast(problem); return; }
  document.getElementById('saveBtn').disabled = true;
  if (editId) { await PC.store.editarOrden(editId, o); PC.toast('Orden actualizada', 'ok'); }
  else { await PC.store.crearOrden(o); PC.toast('Orden creada', 'ok'); }
  setTimeout(() => (location.href = '/dashboard'), 700);
}

async function exportPdf() {
  const o = buildOrden();
  const problem = validate(o);
  if (problem) { PC.toast(problem); return; }
  await PC.pdf.generar(o);
}
