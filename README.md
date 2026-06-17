# Evertech Solutions · Órdenes de Compra

Mini-ERP web para crear, editar y exportar **Órdenes de Compra** con cálculo de IVA (19%),
resumen financiero y **PDF corporativo** (carbón + dorado champagne) listo para enviar.

Emisor fijo: **Inversiones BS Spa** — RUT 77.337.511-9 — San Sebastián 2750, Of 603, Las Condes.

## Stack
HTML5 + TailwindCSS (CDN) + Vanilla JS. Node/Express solo para servir y persistir en local.
PDF con jsPDF + autoTable + QR. Sin frameworks ni base de datos externa.

## Cómo correr (local)
```bash
npm install
npm run dev        # http://localhost:3000
```
En local, Express guarda los datos en `data/ordenes.json`.

## Desplegar en Vercel
```bash
vercel --prod
```
> **Persistencia en Vercel:** el sistema de archivos es de solo lectura, así que en producción
> los datos se guardan en `localStorage` del navegador (sembrado desde `data/ordenes.json`).
> El modo (API local vs. localStorage) se detecta solo vía `/api/health`.

## Acceso (demo)
- Usuario: `admin`
- Contraseña: `admin123`

> El login es **solo demostrativo** (validación en el navegador). Antes de exponerlo con datos
> reales, mover la autenticación al servidor.

## Estructura
```
public/        index, login, dashboard, orden (HTML)
assets/css/    styles.css (paleta carbón + dorado)
assets/js/     config, brand (logo incrustado), storage, auth, login, dashboard, orden, pdf
assets/images/ evertech-logo.png, sello-empresa-mujer.png
data/          ordenes.json (semilla con la OC 022)
server/        server.js (Express + API REST)
```
