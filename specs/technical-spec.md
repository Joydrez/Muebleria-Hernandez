# TECHNICAL SPEC — Mueblería Hernández · Prototipo de Catálogo Web

## 1. Arquitectura propuesta
SPA sin backend, estado 100% en cliente, generación de datos determinista en código. Dos vistas por estado: `home | catalog | detail` con sincronización opcional por hash (`#/producto/:id`). Componentes React funcionales + hooks. Sin router, sin store global, sin fetch.

```
src/
├── main.tsx
├── App.tsx            # orquestador de vistas + header/footer
├── data/products.ts   # tipos + generación determinista de 120 productos + sucursales
├── utils/format.ts    # precio MXN + texto WhatsApp + normalización búsqueda
├── utils/search.ts    # lógica compartida de filtrado/búsqueda (nombre + descripción + categoría + SKU)
├── hooks/useSearchHistory.ts  # historial de búsquedas (localStorage + debounce 1000 ms)
├── components/Header.tsx
├── components/SearchDialog.tsx  # ventana de búsqueda (RF-001): input + resultados (máx. 5) + Filtro + historial
├── components/ProductCard.tsx
├── components/Catalog.tsx  # filtros + búsqueda + orden + grid
├── components/ProductDetail.tsx
├── components/Home.tsx
├── App.css            # diseño completo
└── index.css          # base / reset
```

## 2. Tecnologías
- React 19 + TypeScript + Vite 8 (scaffolding existente). Sin dependencias nuevas.
- CSS vanilla con variables, mobile-first. Sin framework CSS, sin imágenes externas.
- ESLint (config existente). Build `tsc -b && vite build`.
- Imágenes: **URLs externas genéricas de muebles como ejemplos** (D-01) — fotos ilustrativas reales de muebles/interiores, no renders SVG ni placeholders abstractos. El logotipo oficial se carga desde `src/assets/logo.jpg` sin modificación.
- Variantes de producto: identificador `SKU-Color` (ej. `MH-0001-NOG` = SKU MH-0001, color NOG). La vista de detalle muestra SKU-color y el mensaje WhatsApp lo incluye.
- WhatsApp: enlaces externos `https://wa.me/<numero>?text=<encodeURIComponent(msg)>`.

## 3. Decisiones y justificaciones
- Sin router: vistas por `useState` + `location.hash` para back/refresh-friendly. Menor peso, sin dependencias.
- Sin librería de datos ni backend: cumples R-01, demo portable con `npm run dev` / build estático.
- Datos sintéticos con seed ARITMÉTICO (no `Math.random` en render) → imágenes/precios estables entre recargas y testeables.
- Featured: primeros 8 con flag `featured=true` (rotación determinista).
- Búsqueda: normalización NFD sin acentos/minúsculas; filtros combinados (categoría AND sucursal AND texto). RF-001: ventana `SearchDialog` en Header con `<dialog>` abierto vía `showModal()`; coincidencias dinámicas con `onChange` (máx. 5 en la ventana); ejecutar búsqueda (Enter/lupa) redirige a Catálogo con criterio y filtros; historial en `localStorage` con debounce de 1000 ms.
- Orden: `destacados | precio-asc | precio-desc | nombre`.

## 4. Estructura del proyecto
Proyecto existente en `muebleria_Hernandez/` (raíz Vite). La spec se guarda en `<workspace>/specs/`. Entregables de reporte: `<workspace>/reports/code-review.md`, `<workspace>/reports/qa-report.md`. Tests: Vitest (+Testing Library) opcional — se considera viable: lógica pura ([format/normalize/filtros]) + smoke render. Si Vitest no está instalado, el QA ejecuta build+lint+verificación manual documentada y reporta lo no ejecutable.

## 5. Riesgos y mitigación
- Grid pesado (120 tarjetas): imágenes SVG livianas, render sin virtualización (suficiente). 
- Contraste/legibilidad: tokens de color sobrios, texto ≥ 14px, foco visible.
- Accesibilidad: `alt`, `label htmlFor`, botones con texto (no solo iconos), navegación por teclado.
- Origen URLs: solo `wa.me` https, `target="_blank" rel="noopener noreferrer"`.

## 6. Criterios técnicos de aceptación
- **T-01** `npm run build` exit 0; **T-02** `npm run lint` exit 0.
- **T-03** Sin nuevos deps en `package.json` (salvo Vitest/Testing Library si se justifican tests).
- **T-04** 120 productos únicos por SKU; categorías exactamente 7; sucursales 2 con números distintos.
- **T-05** Las únicas URLs externas permitidas son (a) enlaces `wa.me` y (b) imágenes genéricas de muebles como ejemplos (URLs externas de fotos). El logotipo se importa localmente desde `src/assets/logo.jpg`.
- **T-06** `SearchDialog` implementado con elemento `<dialog>` abierto vía `showModal()`, bloqueando el fondo; cierre con X, click fuera o Escape.
- **T-07** Historial de búsquedas persistido en `localStorage` con debounce de 1000 ms, dedupe, máximo 4 tags y eliminación que actualiza estado+storage.
- **T-08** Filtro del `SearchDialog` reutiliza los criterios `category`/`branch`/`order` del Catálogo; la navegación al Catálogo conserva criterio de búsqueda y filtros (hash `#/catalogo?q=&cat=&branch=&order=`).

## 7. Plan de verificación (cada AC ↔ prueba)
Ver `product-spec.md` AC-01..AC-10. QA: tabla con ID/objetivo/pasos/esperado/obtenido/PASS-FAIL + evidencia (captura o salida de comandos). Build+lint+conteo por grep/lectura de código + smoke en navegador cuando sea posible.
