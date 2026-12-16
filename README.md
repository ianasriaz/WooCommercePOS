# WooCommerce Point of Sale (POS) Terminal

A client-side Point of Sale (POS) web application built with React 18, Vite, Zustand, IndexedDB, Supabase, and the WooCommerce REST API v3.

Developed as the **Full Stack Web Development Lab — Semester Project** at **Air University Islamabad** by:
- Saif Ullah Awan
- Muhammad Bilal Ali
- Baseer Mughal
- Muhammad Anas Riaz

## Key Features
- **License-Based Store Authentication:** Validates active store licenses via Supabase (`licenses` table) and hydrates WooCommerce REST credentials into obfuscated IndexedDB storage.
- **Catalog Synchronization & Offline Persistence:** Sequential paginated product sync (`per_page=100`, `modified_after` delta updates) persisted in IndexedDB via `idb-keyval` and Zustand to bypass `localStorage` size limits and avoid server OOM crashes.
- **POS Checkout Terminal:** Barcode scanner listener (`useBarcodeScanner`), live SKU/name/meta search, variable product option selection, stock verification, cash/bank-transfer checkout, discount fee injection, and keyboard shortcuts (`F1`, `F2`, `F3`, `F9`).
- **Sales Dashboard:** Today's sales ledger (filtered across timezones via `date-utils.js`), channel breakdown (in-store vs. online), cross-tab live updates via `BroadcastChannel`, and order inspection.
- **EAN-13 Barcode Generator & Thermal Receipts:** Bulk EAN-13 SKU generation (`BarcodeGeneratorModal`) with WooCommerce write-back (`PUT /wc/v3/products/...`) and 72mm thermal print receipt formatting (`ReceiptModal`).
- **PWA Support:** Configured via `vite-plugin-pwa` for standalone desktop/tablet usage.

## Tech Stack
- **Frontend:** React 18.3, Vite 5.4, React Router DOM 6
- **State & Offline Storage:** Zustand 5, IndexedDB (`idb-keyval`)
- **Backend / APIs:** WooCommerce REST API v3 (Axios + HTTP Basic Auth), Supabase (`@supabase/supabase-js`)
- **Utilities:** `react-barcode`, `vite-plugin-pwa`

## Setup & Run
```bash
npm install
cp .env.example .env
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env
npm run dev
```

Build for production:
```bash
npm run build
```
