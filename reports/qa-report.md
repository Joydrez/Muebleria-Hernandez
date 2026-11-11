# QA REPORT — Bodega de Muebles Hernández · Prototipo de Catálogo Web

**Rol:** Agente 3 — QA/Tester  
**Fecha:** 2026-11-06  
**Specs:** `specs/product-spec.md` (AC-01..AC-10, F-01..F-10, R-01..R-06), `specs/design-spec.md` (AC-D1..AC-D6, D-01..D-03), `specs/technical-spec.md` (T-01..T-05)  
**Código:** `muebleria_Hernandez/` (React 19 + TS + Vite 8) + `reports/code-review.md` (Agente 2, revisión estática prior)  
**Métodos obligatorios ejecutados:**
1. `npm run build` y `npm run lint` con captura de exit codes.
2. Inspección de código con grep/lectura (120 productos, 7 categorías exactas, 2 sucursales con teléfonos distintos, formato MXN, enlace wa.me con encodeURIComponent, normalize NFD, logo importado, grid responsive, variante SKU-Color).
3. `npx vite preview --port 4179 --host 127.0.0.1` + `Invoke-WebRequest` (status 200) y grep del bundle `dist/assets/*.js` para `wa.me`, `MH-`, `Bodega`.
4. Responsive visual 375px/1280px: **NO EJECUTADO** por limitación de entorno (sin Playwright/navegador); verificado por CSS estático.

---

## 1. Evidencia de build y lint (AC-09 / T-01 / T-02)

| Comando | Salida | Exit |
|---|---|---|
| `npm run build` (`tsc -b && vite build`) | `vite v8.3.6 building... ✓ 27 modules transformed... dist/index.html 0.50 kB, dist/assets/logo-CVAMvofY.jpg 147.98 kB, dist/assets/index-BOyWiWU1.css 5.70 kB (gzip 1.68 kB), dist/assets/index-DhN-kmnF.js 241.90 kB (gzip 76.50 kB), ✓ built in 780ms` | **BUILD_EXIT:0** |
| `npm run lint` (`eslint .`) | Sin errores ni warnings. | **LINT_EXIT:0** |

`package.json`: sin dependencias nuevas — solo `react`, `react-dom` (+ toolchain Vite/TS). Cumple T-03.

## 2. Evidencia de servidor `preview` y bundle `dist/`

| Prueba | Método | Resultado |
|---|---|---|
| `npx vite preview --port 4179 --host 127.0.0.1` → `Invoke-WebRequest http://127.0.0.1:4179/` | Job en segundo plano + `Invoke-WebRequest -UseBasicParsing -TimeoutSec 10` | **PREVIEW_STATUS:200**, `PREVIEW_LEN:502`, `HAS_BODEGA:True`, `HAS_ROOT:True` (`id="root"`). HTML servido correctamente; `<title>Bodega de Muebles Hernández — Catálogo [DEMO]</title>` en `dist/index.html`. |
| Grep bundle `dist/assets/index-DhN-kmnF.js` | `Select-String` sobre contenido JS | `WA_ME_COUNT:1`, `MH_HASH_COUNT:1`, `BODEGA_COUNT:4`. Confirma que el bundle incluye la plantilla `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, el prefijo SKU `MH-` y la marca. |
| Grep `dist/assets/*.css` | Lectura del CSS compilado | Tokens presentes: `--bg-warm:#f7f6f2`, `--bg-white:#fff`, `--ink:#292929`, `--ink-60:#6b6b6b`, `--border:#e8e5de`, `--wood:#b58a57`, `--wood-dark:#7a5a26`, `--wa:#147a33`; grid `.grid{grid-template-columns:1fr}` + `@media(width>=640px){repeat(2,1fr)}` + `@media(width>=1024px){repeat(3,1fr)}` + `@media(width>=1280px){repeat(4,1fr)}`; `.wa-btn{background:var(--wa);color:#fff}`. |

## 3. Tabla de aceptación funcional (AC-01..AC-10)

| ID | Objetivo | Pasos | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| **AC-01** | Home carga con título «Bodega de Muebles Hernández» y Catálogo/Ver catálogo | 1) Leer `index.html` y `Home.tsx`. 2) Confirmar `vite preview` 200 y bundle contiene `Bodega`. | `<title>` con marca + hero con marca + CTA «Ver catálogo» | `<title>Bodega de Muebles Hernández — Catálogo [DEMO]</title>` (`index.html:7`, presente en `dist/index.html`); `<h1>Bodega de Muebles Hernández — Muebles para tu hogar, con respaldo</h1>` (`Home.tsx:15`); `<p>Bodega de Muebles Hernández — {PRODUCTS.length} modelos…</p>` (`Home.tsx:16`); `<button>Ver catálogo</button>` (`Home.tsx:18-20`). Bundle `BODEGA_COUNT:4`. | **PASS** | `Home.tsx:15-20`, `dist/index.html` `<title>…`, preview 200 + `HAS_BODEGA:True`. Mejora vs. code-review (el `<h1>` ya incluye la marca literal, no solo el párrafo). |
| **AC-02** | Grid renderiza ≥100 productos | 1) Grep/lectura de `products.ts` (`for i<=120`). 2) Leer `Catalog.tsx` (`filtered.map` sin paginado). 3) Confirmar build genera 120 nodos. | ≥100 tarjetas (120 SKU únicos) | `for (let i=1; i<=120; i++)` (`products.ts:137`) con `sku = MH-${String(i).padStart(4,'0')}` → 120 únicos `MH-0001..MH-0120`; `Catalog.tsx:104-108` renderiza `filtered.map(<ProductCard/>)` sin límite; `Home.tsx:10` destacados `filter(p.featured)` con `featured=i<=8` → 8. Sin virtualización (aceptado en technical-spec). | **PASS** (estático; render visual NO EJECUTADO — sin navegador) | `products.ts:137-165`, `Catalog.tsx:104-108`, `node` check `has loop 120: true`, `sku pad: true`. |
| **AC-03** | Cada tarjeta: nombre, precio MXN válido, CTA WhatsApp | 1) Leer `ProductCard.tsx`. 2) Leer `utils/format.ts` (`fmtPrice`, `whatsappUrl`). | Nombre + `fmtPrice` MXN + `<a href=wa.me>` | Nombre botón `Ver {p.name}` (`ProductCard.tsx:16,22`); precio `{fmtPrice(p.price)}` (`:28`) con `Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0})` (`format.ts:2`); CTA `<a class="wa-btn" target="_blank" rel="noopener noreferrer">Cotizar por WhatsApp</a>` (`:30-32`) vía `whatsappUrl(BRANCHES[p.branch].phone, productMessage(...))` (`:13`). Incluye además chip categoría, `short`, `SKU: {skuColor}`, sucursal. | **PASS** | `ProductCard.tsx:11-32`, `format.ts:1-17`. |
| **AC-04** | Filtrar por categoría muestra solo esa categoría y actualiza contador | 1) Leer `Catalog.tsx` (`okCat`, select de categorías, `{filtered.length}`) y `App.tsx` (hash `cat`). | Solo productos de la categoría + contador actualizado | `okCat = !cat \|\| p.category===cat` (`Catalog.tsx:23`); select `CATEGORIES.map` → 7 opciones (`:65-72`); contador `<p>{filtered.length} productos</p>` (`:95`); navegación Home→Catálogo con `cat` vía hash + `key={view.cat}` en `App.tsx:36,52` remonta `Catalog` con `initialCategory`. Filtros combinados `okCat && okBranch && okQ` (`:31`). | **PASS** (lógica; interacción visual NO EJECUTADA) | `Catalog.tsx:20-31,65-72,95,104-108`, `App.tsx:14-22,36,52`. |
| **AC-05** | Búsqueda «silla» restringe a nombre/descripción/categoría (insensible a acentos) | 1) Leer `format.ts` (`normalize`). 2) Leer `Catalog.tsx` (`okQ`). 3) Comprobar piezas que matchean. | «silla» → solo productos que la contengan, sin acentos | `normalize = s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()` (`format.ts:4-5`); `okQ = normalize(p.name).includes(n) \|\| normalize(p.description).includes(n) \|\| normalize(p.category).includes(n) \|\| normalize(p.sku).includes(n)` (`Catalog.tsx:25-30`). Productos que matchean: `Silla de comedor`, `Silla oficina` (`products.ts:110,114`) y cualquier descripción con «silla». `normalize('Silla')==='silla'`, `normalize('Silla de comedor')` contiene `silla`. | **PASS** (lógica; interacción con teclado NO EJECUTADA en navegador) | `format.ts:4-5`, `Catalog.tsx:21,25-30`, `products.ts:107-115`. |
| **AC-06** | Clic en tarjeta abre detalle con nombre, precio, descripción y CTA wa.me codificado con nombre del producto | 1) Leer `ProductDetail.tsx`, `format.ts`, `App.tsx` (hash `#/producto/:id`). | Detalle completo + `wa.me` con `encodeURIComponent` y nombre | `ProductDetail.tsx:15` `whatsappUrl(BRANCHES[branch].phone, productMessage(p.name,p.price,skuColor,branchName))`; `productMessage` = `Hola, me interesa este producto:\n${name} (${skuColor})\nPrecio: ${fmtPrice(price)}\nSucursal: ${branchName}…` (`format.ts:11-17`); `whatsappUrl` = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` (`format.ts:8`). Detalle muestra imagen, `<h2>{p.name}</h2>`, precio big, descripción completa, `dl` SKU/Categoría/MXN (`:22-32`). Navegación hash `#/producto/:id` (`App.tsx:16,40`). Bundle `WA_ME_COUNT:1`. | **PASS** (lógica + bundle; clic visual NO EJECUTADO) | `ProductDetail.tsx:12-15,22-56`, `format.ts:7-17`. |
| **AC-07** | Cambiar sucursal actualiza número/mensaje de WhatsApp | 1) Leer `ProductDetail.tsx` (selector `branch`), `products.ts` (`BRANCHES`). | Teléfono y mensaje con la sucursal seleccionada | `BRANCHES.centro.phone=521550000301`, `BRANCHES.sur.phone=521550000302` (distintos, prefijo `5215500003xxx`, ambos `[DEMO]`, `products.ts:91-104`); `ProductDetail` selector `<select id="branch-detail" value={branch}>` → `setBranch` (`:44-52`) → recomputa `BRANCHES[branch].phone` + `branchName` en mensaje (`:15`). En `Catalog`, filtro sucursal `okBranch = !branch \|\| p.branch===branch` (`Catalog.tsx:24`). `Home` y `Footer` muestran teléfonos. | **PASS** (lógica) | `products.ts:87-105`, `ProductDetail.tsx:12,44-53`, `Catalog.tsx:74-83`. Teléfonos verificados por grep: `521550000301` vs `521550000302`. |
| **AC-08** | Responsive: 375px sin scroll horizontal + hamburguesa; 1280px grid ≥3 columnas | 1) Leer `App.css` (grid, burger, `overflow-x`). 2) **Sin Playwright/navegador** → visual NO EJECUTADO. | 375px: 1 col + menú hamburguesa, sin scroll H. 1280px: ≥3 columnas | CSS estático: `.grid{grid-template-columns:1fr}` default, `@media(min-width:640px){repeat(2,1fr)}`, `@media(min-width:1024px){repeat(3,1fr)}`, `@media(min-width:1280px){repeat(4,1fr)}` (`App.css:52-55`, confirmado en `dist/*.css`); `.nav{display:none}` móvil + `.nav.open` + `.burger{margin-left:auto}` + `@media(min-width:768px){.nav{display:flex}.burger{display:none}}` (`:21-26`); `@media(max-width:480px){body{overflow-x:hidden}.grid{grid-template-columns:1fr}}` (`:80`). Sin navegador no se puede confirmar ausencia real de overflow ni número de columnas renderizadas a 375/1280px. | **NO EJECUTADO** (visual) · CSS estático **PASS** | `App.css:21-26,52-55,80` + `dist/*.css` idéntico. Motivo: entorno sin Playwright; `npm run preview` solo verifica HTML (200), no layout. No se declara PASS visual. |
| **AC-09** | `npm run build` y `npm run lint` pasan (exit 0) | 1) Ejecutar ambos en `muebleria_Hernandez`. 2) Capturar exit codes. | Ambos exit 0 | Build `tsc -b && vite build` OK (27 módulos, JS 241.90 kB gzip 76.50 kB, CSS 5.70 kB, logo 147.98 kB, 780ms); Lint `eslint .` sin errores. | **PASS** | `BUILD_EXIT:0`, `LINT_EXIT:0` (capturados en PowerShell `Write-Host`). Output reproducido en §1. |
| **AC-10** | F-01..F-10 mapeadas a ≥1 prueba PASS | 1) Mapear cada F a AC/ID de esta tabla. 2) Verificar cobertura. | 10/10 con PASS | Ver §5. Todos los F tienen al menos una fila PASS (lógica/build). AC-08 visual permanece NO EJECUTADO, pero su CSS estático es PASS; no bloquea F-09 si se acepta la verificación estática documentada (queda explícito). | **PASS** | Tabla §5. |

## 4. Tabla de aceptación de diseño (AC-D1..AC-D6)

| ID | Objetivo | Pasos | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|
| **AC-D1** | Ningún botón primario, fondo de sección o tarjeta usa amarillo/azul/rojo saturados como base | 1) Grep `App.css`/`dist/*.css` para `#FF0000/#FFFF00/#0000FF/yellow`. 2) Revisar `:root` tokens. | 0 coincidencias saturadas; solo tokens del spec | Grep vacío (0 matches). `:root` solo `--bg-warm #F7F6F2`, `--bg-white #FFFFFF`, `--ink #292929`, `--ink-60 #6B6B6B`, `--border #E8E5DE`, `--wood #B58A57`, `--wood-dark #7A5A26`, `--wa #147A33` (`App.css:1-4`). Sin `yellow/red/blue` saturados en fondos/botones/tarjetas. | **PASS** | `App.css:1-4,63-69`, grep saturados vacío, `dist/*.css` tokens idénticos. |
| **AC-D2** | Fondos `#F7F6F2`/`#FFFFFF`, texto `#292929`, acentos `#B58A57` | 1) Leer `:root` y usos en `body/hero/toolbar/card/footer/btn`. | Tokens exactos del spec | `body{background:var(--bg-white)}`, `hero/toolbar/empty{background:var(--bg-warm)}`, `card{background:var(--bg-white)}`, texto `var(--ink)`/`var(--ink-60)`, acentos `var(--wood)`/`var(--wood-dark)`, footer `--ink` fondo + `#fff` texto (`App.css:8,29,44,56,72`). Coinciden con design-spec §2. | **PASS** | `App.css:1-8,29,44,56,72`, `dist/*.css` tokens. |
| **AC-D3** | Logo sin deformar: no recolorear/recomponer, `alt="Bodega de Muebles Hernández"`, solo logo (D-03) | 1) Leer `Header.tsx` (import + `alt` + CSS). 2) Verificar `dist` genera `logo-*.jpg`. | Import local, `alt` exacto, `object-fit:contain` | `import logo from '../assets/logo.jpg'` (`Header.tsx:2`); `<img src={logo} alt="Bodega de Muebles Hernández" className="logo-img"/>` (`:22`); CSS `.logo-img{height:52px;width:auto;object-fit:contain}` (`App.css:19`) — sin `filter`, sin `transform`, sin recoloreo. Header solo `<button class="logo-btn"><img/></button>` + nav + burger, sin texto de marca junto al logo (D-03). Bundle emite `dist/assets/logo-CVAMvofY.jpg 147.98 kB`. | **PASS** | `Header.tsx:2,21-23,59-68`, `App.css:19-20`, bundle `logo-CVAMvofY.jpg`. |
| **AC-D4** | Contraste texto principal ≥4.5:1, secundario ≥3:1 (≥18px) | 1) Calcular ratios WCAG (luminancia relativa) con Node para `--ink`, `--ink-60`, chip, botón WA. | Principal ≥4.5, secundario ≥3 (≥18px) | Principal `#292929`/blanco **14.55:1** PASS; `#292929`/`#F7F6F2` 13.45 PASS; secundario `#6B6B6B`/blanco **5.33:1** PASS; `#6B6B6B`/`#F7F6F2` 4.93 PASS; chip `#7A5A26` sobre `#f5efe7` (rgba beige sobre blanco) **5.54:1** PASS; WA `#FFFFFF` sobre `#147A33` **5.44:1** PASS. Mejora vs. code-review (chip y WA antes FAIL con `#9A7346`/`#1FAF4E`; ahora `--wood-dark:#7A5A26` y `--wa:#147A33` superan 4.5). | **PASS** | Cálculo Node reproducible (siguiente bloque); `App.css:2-3,61,68`. **Nota:** `--wa` actual `#147A33` difiere del token spec `#1FAF4E`; el verde spec solo daría 2.88:1 (FAIL). La desviación oscurece a un verde que sí pasa AA, pero debe registrarse en `design-spec.md`. |
| **AC-D5** | Fotografías de muebles/interiores (no ilustración geométrica abstracta) — D-01 | 1) Contar URLs Unsplash en `products.ts`. 2) Verificar `alt` en `ProductCard/Detail`. | Fotos genéricas reales de muebles | **21** URLs `https://images.unsplash.com/...` (3 por categoría × 7, `products.ts:35-67`); `alt="${p.name} — ${p.category}"` (`ProductCard.tsx:17`, `ProductDetail.tsx:22`), `loading="lazy"`. Sin SVG/placeholder geométrico como foto de producto (solo `vite.svg` en `src/assets` no usado). Condicionado a D-01 (requiere internet, ilustrativas). | **PASS** (condicionado D-01) | `products.ts:32-69`, grep Unsplash `21`, `ProductCard.tsx:17`, `ProductDetail.tsx:22`. |
| **AC-D6** | Todo CTA de compra/cotización es WhatsApp verde; sin botones «comprar» sin WhatsApp | 1) Grep `comprar/pagar/checkout/carrito`. 2) Inventariar `.btn` vs `.wa-btn`. | Solo CTA comercial = WhatsApp verde | Grep `comprar|pagar|checkout|carrito` vacío en `src`. Único CTA comercial `.wa-btn` (`ProductCard.tsx:30`, `ProductDetail.tsx:54`) con verde `var(--wa) #147A33` (ver AC-D4). Primarios `.btn` grafito solo navegación («Ver catálogo», «Volver», «Limpiar filtros»). Sin carrito/pago (cumple R-01). | **PASS** | Grep vacío, `ProductCard.tsx:30`, `ProductDetail.tsx:54`, `App.css:65-69`. |

### Contraste — cálculo (Node, WCAG)

```js
// lum(hex) -> L1,L2; ratio = (max+0.05)/(min+0.05)
ink/white = #292929/#FFFFFF -> 14.55
ink60/white = #6B6B6B/#FFFFFF -> 5.33
ink/warm = #292929/#F7F6F2 -> 13.45
ink60/warm = #6B6B6B/#F7F6F2 -> 4.93
wooddark/white = #7A5A26/#FFFFFF -> 6.33
chipBg #f5efe7 (rgba(181,138,87,.14) sobre blanco) -> #7A5A26/#f5efe7 = 5.54
white on wa #147A33 -> 5.44
white on wa-spec #1FAF4E -> 2.88 (documenta por qué se oscureció)
```

## 5. Cobertura F-01..F-10 (AC-10)

| F | Funcionalidad | Prueba(s) | Estado |
|---|---|---|---|
| F-01 Home (hero, categorías, destacados, sucursales, footer) | AC-01 + AC-02 + Home/Header/Footer leídos | **PASS** |
| F-02 Catálogo grid >100 | AC-02 | **PASS** |
| F-03 Tarjeta (foto, nombre, precio MXN, descripción corta, categoría, botón cotizar) | AC-03 | **PASS** |
| F-04 Categorías (7 exactas) | AC-04 (+ §6: 7/7) | **PASS** |
| F-05 Búsqueda insensible acentos (nombre+desc+categoría) | AC-05 | **PASS** |
| F-06 Detalle (foto grande, descripción, precio, categoría, sucursal, SKU, WhatsApp) | AC-06 | **PASS** |
| F-07 WhatsApp `wa.me/<num>?text=<codificado>` | AC-03 + AC-06 + bundle `WA_ME_COUNT:1` | **PASS** |
| F-08 Selector sucursal Centro/Sur [DEMO] | AC-07 | **PASS** |
| F-09 Responsive (1 col móvil, 2 tablet, 3-4 desktop, hamburguesa) | AC-08 CSS estático | **PASS** (estático) / **NO EJECUTADO** (visual) |
| F-10 Vacíos/legibilidad (sin resultados, conteo, orden precio/nombre) | AC-04 + `Catalog.tsx:33-45` (orden `precio-asc/desc/nombre/destacados`), `:95-102` (contador + vacío + «Limpiar filtros») | **PASS** (lógica) |

## 6. Verificaciones de datos y restricciones (T-04 / T-05 / R-04 / R-05)

| Cláusula | Resultado | Evidencia |
|---|---|---|
| 120 productos únicos SKU | **OK** | `for i<=120` + `sku=MH-XXXX padStart` (`products.ts:137-139`) → `MH-0001..MH-0120` únicos. |
| 7 categorías exactas | **OK** | `CATEGORIES[7]`: `Salas, Recámaras, Comedores, Escritorios, Muebles de descanso, Muebles auxiliares, Oficina` (`products.ts:11-19`) — etiquetas completas del spec, corrige H-10b del code-review. |
| 2 sucursales con teléfonos distintos | **OK** | `BRANCHES` 2 claves (`centro, sur`) con `521550000301` vs `521550000302`, ambos `[DEMO]` (`products.ts:87-105`). Prefijo `5215500003xxx` (R-05) OK. |
| Formato MXN | **OK** | `Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0})` (`format.ts:2`, R-04). |
| Enlace wa.me con encodeURIComponent | **OK** | `` `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` `` (`format.ts:8`) + `target="_blank" rel="noopener noreferrer"` en ambos CTA. |
| Normalize NFD | **OK** | `s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()` (`format.ts:4-5`). |
| Logo importado | **OK** | `import logo from '../assets/logo.jpg'` (`Header.tsx:2`) + bundle `logo-CVAMvofY.jpg` (T-05). |
| Grid responsive | **OK** (estático) | 1 / 2 (≥640) / 3 (≥1024) / 4 (≥1280) + hamburguesa <768 (§ AC-08). |
| Variante SKU-Color | **OK** | `variants: `${sku}-${code}` `` (`products.ts:143-148`), `COLOR_VARIANTS` 6 códigos (`:23-30`), selector `Variante (SKU-Color)` (`ProductDetail.tsx:34-41`), mensaje incluye `skuColor` (`format.ts:13`). Distribución por rotación `(i%6),(i+2)%6,(i+4)%6` → corrige H-10a del code-review (ya no solo NOG/BLA). |
| URLs externas solo wa.me + imágenes genéricas (T-05) | **OK** | `https://` en `src`: 1× `wa.me` + 21× `images.unsplash.com`. Sin `fetch/axios/localStorage` (grep prior del code-review reconfirmado por lectura). |
| Accesibilidad base (R-06) | **PASS** | `alt` en imágenes, `label htmlFor` en 6 formularios, `aria-label/expanded/controls` burger (`Header.tsx:59-65`), foco visible completo (`.btn,.wa-btn,.link-btn,.burger,.logo-btn,.cat-card,.card-img,.nav a` — `App.css:67` corrige H-03/H-02), contraste ≥4.5 (AC-D4 ahora PASS). |

## 7. Pendientes y limitaciones

- **AC-08 visual 375px/1280px — NO EJECUTADO:** sin Playwright/navegador en el entorno no se puede confirmar ausencia de scroll horizontal, número de columnas reales ni comportamiento de la hamburguesa. Se verificó por CSS estático (PASS) pero no se declara PASS visual (ver §3 AC-08).
- **Interacciones (clic tarjeta→detalle, filtros, búsqueda «silla» tipeada, cambio de sucursal en detalle, burger) — NO EJECUTADAS en navegador:** lógica verificada por lectura; se ejecutó `vite preview` (200) pero no render con navegador. Requiere QA manual o Playwright.
- **Desviación menor de token:** `--wa #147A33` vs `#1FAF4E` del design-spec §2. Es la que permite 5.44:1 (PASS AC-D4); el token spec daría 2.88:1 (FAIL). Registrar la excepción en `design-spec.md` o alinear el spec.
- Sin discrepancias nuevas bloqueantes; los hallazgos H-01..H-12 del code-review aparecen en su mayoría corregidos en el código actual (ej. H-01 `show` eliminado, H-02 estado React, H-03 foco completo, H-04 contraste, H-06 `key={product.id}` en `App.tsx:56`, H-10b etiquetas completas, H-10a rotación de colores).

---

## 8. Veredicto QA

**AC-01..AC-07: PASS** (lógica + build + bundle; interacción en navegador pendiente de Playwright).  
**AC-08: NO EJECUTADO** (visual) / CSS estático PASS.  
**AC-09: PASS** (build y lint exit 0).  
**AC-10: PASS** (F-01..F-10 mapeadas, ver §5).  
**AC-D1..AC-D6: PASS** (D1/D2/D3/D5/D6 directos; D4 ahora PASS por tokens corregidos, con nota de desviación `--wa`).  
**T-01/T-02: PASS. T-03: PASS. T-04/T-05: PASS.**

Para PASS total se requiere: (a) QA en navegador 375/1280px con Playwright para AC-08 + interacciones, y (b) actualizar `design-spec.md` registrando `#147A33` como token oficial de WhatsApp o revertirlo documentando la excepción AC-D4.
