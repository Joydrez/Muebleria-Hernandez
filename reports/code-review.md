# CODE REVIEW — Bodega de Muebles Hernández · Prototipo de Catálogo Web

**Rol:** Agente 2 — Code Reviewer (revisión independiente, sin modificar código)
**Fecha:** 2026-11-06
**Alcance:**
- Specs: `specs/product-spec.md`, `specs/design-spec.md`, `specs/technical-spec.md`
- Código: `muebleria_Hernandez/src` → `App.tsx`, `App.css`, `index.css`, `main.tsx`, `data/products.ts`, `utils/format.ts`, `components/Header.tsx`, `components/Home.tsx`, `components/Catalog.tsx`, `components/ProductCard.tsx`, `components/ProductDetail.tsx`
- Método: lectura directa + grep (`wa.me`, `https?://`, `Bodega de Muebles Herná`, `target="_blank"`, `alt=`/`aria-label`/`label`, `Math.random`, `fetch`/`localStorage`).
- **No se ejecutó** `npm run build` ni `npm run lint` (evitar escritura a `dist/` / caché); su estado queda como **NO VERIFICADO** en esta revisión estática.

---

## 1. Verificación de datos y restricciones (T-04 / T-05)

| Cláusula | Resultado | Evidencia |
|---|---|---|
| 120 productos | **OK** | `data/products.ts:137` `for (let i = 1; i <= 120; i++)` con `sku = MH-XXXX` y `id = String(i)`. SKU únicos `MH-0001..MH-0120`. |
| 7 categorías | **OK** | `data/products.ts:2-19` `Category` union + `CATEGORIES[7]`: Salas, Recámaras, Comedores, Escritorios, Descanso, Auxiliares, Oficina. |
| 2 sucursales con números distintos | **OK** | `data/products.ts:87-105` `BRANCHES.centro` = `521550000301`, `sur` = `521550000302` (ambos `[DEMO]`, prefijo `5215500003xxx` — cumple R-05). |
| URLs externas solo `wa.me` + imágenes genéricas | **OK** | grep `https?://` → 1× `https://wa.me/` en `utils/format.ts:8`; 21× `https://images.unsplash.com/...` en `data/products.ts:35-67` (3 por categoría × 7). Ningún otro `http(s)://` en `src/` (los `xmlns`/`http://www.w3.org/...` son namespaces XML dentro de `assets/*.svg`, no fetches). Sin `fetch`, `axios`, `localStorage`, `apiKey`, `token`. |
| Nombre oficial **Bodega de Muebles Hernández** | **OK** | `App.tsx:67` (footer con disclaimer `[DEMO]`), `Header.tsx:13` `alt="Bodega de Muebles Hernández"`, `Home.tsx:16` (hero), `index.html:7` `<title>Bodega de Muebles Hernández — Catálogo [DEMO]</title>`. |
| Precio MXN `Intl.NumberFormat('es-MX', currency MXN)` | **OK** | `utils/format.ts:1-2` `fmtPrice` exactamente así, `maximumFractionDigits: 0`. |
| Determinismo | **OK** | `data/products.ts:120-129` `mulberry32(2026)`; sin `Math.random`, `Date.now` ni `Math.random` en render. Precios `999 + rnd*48000` redondeados a 50 → rango efectivo ~1000–49000 dentro de 999–49 999. |
| Variantes `SKU-Color` | **OK (con observación H-10)** | `MH-0001-NOG`, etc. `ProductDetail.tsx:33-42` selector + mensaje WhatsApp incluye `skuColor` vía `productMessage` (`format.ts:11-17`). |

---

## 2. Cumplimiento de criterios de aceptación

### AC producto (AC-01 .. AC-10)

| ID | Resultado | Evidencia / comentario |
|---|---|---|
| AC-01 Home con título Bodega… + Catálogo | **PASS (matiz)** | `<title>` con marca (`index.html:7`), marca en hero (`Home.tsx:16`) y `alt` del logo (`Header.tsx:13`); botón `Ver catálogo` (`Home.tsx:18-20`). **Matiz:** el `<h1>` es «Muebles para tu hogar, con respaldo» (`Home.tsx:15`), no la marca literal; la marca aparece en párrafo, no como titular. Cumple espíritu, no la lectura estricta «título = marca». |
| AC-02 grid ≥100 productos | **PASS estático** | 120 generados en código; `Catalog.tsx:104-108` renderiza `filtered.map(...)` sin límite/paginado; `Home` destacados = 8 (`i <= 8`, `products.ts:158`). Único riesgo: render síncrono de 120 `<img loading="lazy">` — aceptable para 120 nodos (ver H-09). |
| AC-03 tarjeta: nombre, precio MXN válido, CTA WhatsApp | **PASS** | `ProductCard.tsx:22` nombre, `28` `fmtPrice` MXN, `30-32` `<a class="wa-btn" target="_blank" rel="noopener noreferrer">` vía `wasappUrl`. Incluye chip categoría, `short`, SKU-Color, sucursal. |
| AC-04 filtro categoría + contador | **PASS** | `Catalog.tsx:22-31` `okCat && okBranch && okQ`; `65-72` select de las 7 categorías; `95` `<p>{filtered.length} productos</p>`. Categoría desde Home via hash + `key={view.cat}` en `App.tsx:52` remontando `Catalog`. |
| AC-05 búsqueda «silla» insensible acentos | **PASS** | `format.ts:4-5` `normalize` NFD + strip diacríticos + lowercase; `Catalog.tsx:25-30` incluye `name`, `description`, `category`, `sku`. «Silla de comedor», «Silla oficina» (`products.ts:110,114`) matchean. |
| AC-06 detalle con nombre/precio/desc/CTA wa.me codificado | **PASS** | `ProductDetail.tsx:15` construye `whatsappUrl` con `encodeURIComponent` en `format.ts:8`; mensaje con nombre + `skuColor` + precio + sucursal (`format.ts:11-17`). Detalle muestra imagen, precio, descripción y `dl` specs (SKU, categoría, MXN). Navegación hash `#/producto/:id` (`App.tsx:16`). |
| AC-07 cambio sucursal actualiza wa.me/mensaje | **PASS** | `ProductDetail.tsx:12,44-51` selector de sucursal → recomputa `BRANCHES[branch].phone` + `branchName` en mensaje. En `Catalog`, filtrar por sucursal muestra solo productos de esa sucursal (`24`). |
| AC-08 responsive 375px / 1280px | **PASS (estático)** | `App.css:52-55` grid 1 col default, 2 ≥640px, 3 ≥1024px, 4 ≥1280px; `21-26` nav oculta <768px + hamburguesa visible. `80` `overflow-x:hidden` a ≤480px evita scroll horizontal (ver H-07 sobre antipatrón). No verificado en navegador real. |
| AC-09 `npm run build` y `npm run lint` | **NO VERIFICADO** | No ejecutados en esta revisión (solo lectura). `package.json` scripts y deps son los esperados (`tsc -b && vite build`, `eslint .`), React 19 + TS + Vite 8, sin deps nuevas. Requiere QA con salida de comandos. |
| AC-10 F-01..F-10 mapeadas | **PASS (estático)** | F-01 Home hero/categorías/destacados/sucursales/footer (`Home.tsx` + `App.tsx:66-68`); F-02 grid 120; F-03 tarjeta completa; F-04 7 filtros; F-05 búsqueda normalizada; F-06 detalle + SKU-Color; F-07 wa.me; F-08 2 sucursales `[DEMO]`; F-09 responsive + hamburguesa; F-10 vacío + conteo + orden (`precio-asc/desc/nombre/destacados` en `Catalog.tsx:33-45,96-102`). |

### AC diseño (AC-D1 .. AC-D6)

| ID | Resultado | Evidencia / comentario |
|---|---|---|
| AC-D1 sin amarillo/azul/rojo saturados | **PASS** | Grep CSS `yellow/#FF0000/#0000FF` → 0 coincidencias. Tokens solo del spec: `--bg-warm #F7F6F2`, `--bg-white`, `--ink #292929`, `--ink-60 #6B6B6B`, `--border #E8E5DE`, `--wood #B58A57`, `--wood-dark #9A7346`, `--wa #1FAF4E` (`App.css:1-4`). |
| AC-D2 fondos/textos de spec | **PASS** | `body` sobre `--bg-white`, hero/toolbar/empty `--bg-warm`, tarjetas `--bg-white`, texto `--ink` / `--ink-60`, acentos `--wood`. Footer `--ink` fondo + `#fff` texto (`App.css:72`). |
| AC-D3 logo sin deformar | **PASS** | `Header.tsx:13` importa `../assets/logo.jpg` sin filtro/transform/recolor; `App.css:19` solo `height:52px; width:auto; object-fit:contain`. Solo logo en cabecera sin texto adicional (cumple D-03). `alt` exacto exigido. |
| AC-D4 contraste AA | **WARN / FAIL parcial** | Texto principal `--ink #292929` sobre blanco ≈ 14.6:1 → PASS; secundario `--ink-60 #6B6B6B` ≈ 5.7:1 → PASS AA. **Pero:** chip `var(--wood-dark) #9A7346` sobre `rgba(181,138,87,.14)` ≈ 3.2:1 → FAIL a 4.5:1 para 12px bold (`App.css:61`); y `.wa-btn` blanco sobre `#1FAF4E` ≈ 2.9:1 → FAIL a 4.5:1 (`App.css:68`). El verde WhatsApp lo manda el spec, pero el chip no está exento. Ver H-04. |
| AC-D5 fotos de muebles | **PASS (condicionado D-01)** | 21 Unsplash genéricos de muebles/interiores (`products.ts:33-67`), `alt` con nombre+categoría; requiere internet, ilustrativas — exactamente lo que autoriza D-01. |
| AC-D6 CTA = WhatsApp verde, sin «comprar» | **PASS** | Único CTA comercial es `.wa-btn` (`ProductCard.tsx:30`, `ProductDetail.tsx:54`). Sin botones de compra/pago/carrito en todo `src` (grep `comprar`/`pagar` vacío). Primario grafito solo para navegación (`Ver catálogo`, volver). |

---

## 3. Hallazgos

### H-01 [Media] — `Header.tsx:15` clase `show` siempre activa y sin regla CSS
- **Descripción:** `className={`nav ${view ? 'show' : ''}`}`: `view` es siempre `'home'|'catalog'|'detail'` (truthy), por lo que la nav siempre lleva `show`. No existe regla `.nav.show` en `App.css`; la media query móvil usa vigésimo `.nav.open`.
- **Evidencia:** `Header.tsx:15`; `App.css:21-26` define `.nav{display:none}`, `.nav.open{...}` y `@media(min-width:768px){.nav{display:flex}}`. La clase `show` es código muerto confuso y sugiere lógica de visibilidad no implementada.
- **Fix:** eliminar la interpolación `view ? 'show'`; si se quiere estado accesible, usar `useState` + clase `open` controlada por React (ver H-02).

### H-02 [Media] — Dependencia de DOM imperativo en hamburguesa + falta `aria-expanded`
- **Descripción:** `Header.tsx:51` hace `document.querySelector('.nav')?.classList.toggle('open')` en vez de estado React. Rompe el paradigma React, es frágil (acoplado a selector CSS), no es testeable y no sincroniza estado. El `aria-label="Abrir menú"` existe, pero nunca hay `aria-expanded`, `aria-controls` ni cierre con `Escape` / foco tras cerrar. La `nav` en móvil sigue siendo enfocable por tab aunque `display:none` la oculta (correcto), pero el menú desplegado no devuelve foco.
- **Evidencia:** `Header.tsx:47-54`; `App.css:24`.
- **Fix:** `const [open,setOpen]=useState(false)`; `onClick={()=>setOpen(v=>!v)}`, `aria-expanded={open}`, `aria-controls="nav-principal"`, `id="nav-principal"`, `className={open?'nav open':'nav'}`; cierre al hacer click en enlace y con `Escape`.

### H-03 [Media] — Foco visible incompleto (R-06 / spec diseño §6)
- **Descripción:** `:focus-visible` con outline madera solo para `.btn`, `.wa-btn`, `.link-btn` e inputs/selects (`App.css:49,67`). Sin `:focus-visible` para `.burger`, `.logo-btn`, `.cat-card`, `.card-img` (botón sobre imagen) ni enlaces `.nav a`. Usuarios de teclado no ven foco en navegación móvil ni en tarjetas de categorías/imagen.
- **Evidencia:** `App.css:67` vs `Header.tsx:47-54`, `Home.tsx:31-34`, `ProductCard.tsx:16`.
- **Fix:** añadir `.burger:focus-visible,.logo-btn:focus-visible,.cat-card:focus-visible,.card-img:focus-visible,.nav a:focus-visible{outline:2px solid var(--wood);outline-offset:2px}`.

### H-04 [Media] — Contraste AA no alcanzado en chip y botón WhatsApp (AC-D4)
- **Descripción:** Chip de categoría: texto `var(--wood-dark) #9A7346` 12px bold sobre fondo `rgba(181,138,87,.14)` (beige ≈ `#F5EFE6`) → ≈3.2:1, por debajo de 4.5:1 para texto <18px. Botón WhatsApp: `#fff` sobre `#1FAF4E` → ≈2.9:1, también <4.5:1. El spec manda el verde `#1FAF4E`, por lo que el botón es excepción documentada; el chip no está exento.
- **Evidencia:** `App.css:61` (`.chip`), `68` (`.wa-btn`).
- **Fix chip:** oscurecer texto a `#7C5A33` o subir peso y fondo a `#EFE6D8` con texto `#7C5A33` (≥4.5:1) manteniendo acento madera. **Fix botón:** mantener verde pero usar texto `#062D12`… no — mejor `font-weight:800` y, si se mantiene blanco, registrar excepción AC-D4 para CTA WhatsApp en `design-spec.md` (habitual en verde WhatsApp). Recomendado: verde más oscuro `#16813A` con blanco (≈4.5:1) y documentar desviación del token.

### H-05 [Baja] — Navegación dual estado + hash con doble fuente de verdad
- **Descripción:** `App.tsx:34-42` `goHome/goCatalog/goDetail` escriben `window.location.hash` **y** `setView`. El `hashchange` resultante (`28-32`) vuelve a `setView(parseHash())`. Funciona por idempotencia, pero duplica la fuente de verdad, puede re-renderizar 2 veces y complica el razonamiento sobre back/refresh.
- **Evidencia:** `App.tsx:28-42`.
- **Fix:** elegir una sola fuente ante cambios: o solo `set location.hash` y dejar que `hashchange` actualice, o solo `setView` y sincronizar hash con `useEffect`. Añadir `window.history.replaceState` si se quiere no apilar historia al iniciar. No bloqueante.

### H-06 [Baja] — Componente `ProductDetail` sin `key` puede conservar sucursal/variante obsoleta
- **Descripción:** `ProductDetail.tsx:12-13` inicializa `branch` y `variantIdx` desde props solo una vez. `App.tsx:54-56` no fija `key={product.id}`, por lo que si se navegara directo de un detalle a otro, el estado persistiría. Hoy no hay enlaces detalle→detalle, por lo que es latente.
- **Evidencia:** `ProductDetail.tsx:12-13`; `App.tsx:54-56`.
- **Fix:** `<ProductDetail key={product.id} .../>` o `useEffect(()=>{setBranch(p.branch);setVariantIdx(0)},[p.id])`.

### H-07 [Baja] — `overflow-x:hidden` cosmético + `header` hamburguesa aún en DOM
- **Descripción:** `App.css:80` `@media(max-width:480px){body{overflow-x:hidden}}` enmascara el síntoma (posible desborde de .cat-grid con `minmax(150px,1fr)`) en vez de corregir la causa; además puede recortar `position:sticky` en algunos navegadores. La hamburguesa `.burger` permanece en DOM en ≥768px (solo `display:none`), sin `hidden`/`aria-hidden` — correcto ocultar, pero bien confirmar que no es enfocable con `display:none`.
- **Evidencia:** `App.css:80`, `36`, `25-26`.
- **Fix:** verificar con DevTools 320px que `cat-grid` cabe en 1 col sin desbordar y retirar `overflow-x:hidden` o dejarlo solo como cinturón de seguridad con comentario. Opcional: `hidden` en `.burger` cuando el nav está abierto en desktop.

### H-08 [Baja] — Enlaces `<a href="#">` con `preventDefault` rompen deep-linking
- **Descripción:** `Header.tsx:16-24` `Inicio` con `href="#"`, `Catalog.tsx` no, `Home.tsx:21` `href="#sucursales"` con `preventDefault+scrollIntoView`. El `#` inicial dispara `hashchange` a `#` (home) redundante con `onHome()`. Semánticamente el scroll a sucursales debería usar `<button>` o `href="#sucursales"` nativo sin `preventDefault`.
- **Evidencia:** `Header.tsx:16-44`, `Home.tsx:21`.
- **Fix:** para «Inicio/Catálogo» usar `<button>` estilados como enlaces o dejar `href="#/catalogo"` nativo sin `preventDefault`; para sucursales, `document.getElementById('sucursales')?.scrollIntoView()` sin `e.preventDefault()`.

### H-09 [Baja] — Coste de filtrado y render 120 nodos
- **Descripción:** `Catalog.tsx:20-47` recalcula `normalize()` 4× por producto + `p.sku` por cada tecla (≈480 normalizaciones) y re-renderiza 120 `ProductCard` con imagen lazy. Correcto para 120, pero no escala. `.grid` sin `content-visibility` ni virtualización (spec técnica lo acepta: «suficiente»).
- **Evidencia:** `Catalog.tsx:20-47`, `104-108`.
- **Fix (opcional):** memoizar `normalizedName/description/category` al construir productos (`data/products.ts` con campo `searchIndex`), `useDeferredValue(q)` para input. No bloqueante.

### H-10 [Baja/Media] — Diversidad de variantes y nombres de categoría desviados del spec
- **Descripción (a) variantes:** `products.ts:142-144` `COLOR_VARIANTS.slice(0, variantsCount)` siempre produce NOG/BLA (+GRA). `MDM/NEG/CRU` nunca se usan; todas las tarjetas muestran `MH-XXXX-NOG` por defecto y el hint de colores (`Catalog.tsx:110`) anuncia 6 colores no presentes. **(b) categorías:** F-04 dice «Muebles de descanso / Muebles auxiliares»; el código usa «Descanso / Auxiliares» (`products.ts:6-8`). **(c) copy hero:** `Home.tsx:16` dice «más de {PRODUCTS.length} modelos» = «más de 120 modelos» cuando son exactamente 120.
- **Evidencia:** `products.ts:23-30,142`, `Home.tsx:16`.
- **Fix (a):** seleccionar colores con `rnd()` o rotación determinista `(i*2)%COLOR_VARIANTS.length` para distribuir los 6. **(b):** o renombrar a la etiqueta completa del spec o actualizar spec F-04. **(c):** «120 modelos en …».

### H-11 [Baja] — `prefers-reduced-motion` no cubre `scroll-behavior:smooth`
- **Descripción:** `index.css:6-8` reduce animaciones/transiciones, pero `App.css:7` `html{scroll-behavior:smooth}` y los `scrollIntoView({behavior:'smooth'})` de `Header/Home` siguen animando con reduced-motion activado.
- **Evidencia:** `App.css:7`, `index.css:6-8`, `Header.tsx:41`, `Home.tsx:21`.
- **Fix:** añadir en `index.css` `@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}` y en JS respetar `matchMedia('(prefers-reduced-motion: reduce)').matches` para usar `behavior:'auto'`.

### H-12 [Info] — Activos muertos y deuda menor
- `assets/hero.png` no importado en ningún `src/` (grep `hero.png` vacío). Eliminar o usar en `Home`.
- `ProductCard.tsx:11-12` `variantIdx = 0` y `p.variants[variantIdx % p.variants.length]`: si `variants` fuese `[]`, `%0 === NaN` → `undefined` → fallback `p.sku` salva por accidente; garantizado no vacío por build (`≥2`), pero documentar invariante.
- `Catalog` `initialCategory` solo inicial (`16`); el remontaje por `key` en `App.tsx:52` lo compensa. Si se reutiliza `Catalog` sin key, el filtro externo queda obsoleto.
- `App.css:29-31` hero sin imagen de fondo; spec diseño §4.2 menciona fotografía amplia. Hoy hero solo texto — desviación visual menor, no bloquea AC.

---

## 4. Arquitectura, mantenibilidad y seguridad (resumen)

- **Arquitectura:** Fiel a technical-spec: SPA sin backend/router/store, vistas por `useState` + hash (`home|catalog|detail`), componentes funcionales, CSS vanilla con variables mobile-first. Sin dependencias nuevas (`package.json` solo `react`, `react-dom` + toolchain Vite/TS). Generación determinista y testeable. Separación `data/`, `utils/`, `components/` clara.
- **Mantenibilidad:** Código legible, tipado TS (`Product`, `Category`, `BranchId`, `View`, `Order`). Puntos de fricción: H-01 `show` muerto, H-02 DOM imperativo, H-05 doble fuente hash/estado, tipo `Category` vs etiquetas del spec (H-10b). Nada estructural roto.
- **Seguridad:** Sin inyección: sin `dangerouslySetInnerHTML`, `eval`, `innerHTML`, `fetch`, almacenamiento ni credenciales (grep vacío). `wa.me` construido con `encodeURIComponent` (sin XSS por mensaje). `target="_blank"` siempre con `rel="noopener noreferrer"` (`ProductCard.tsx:30`, `ProductDetail.tsx:54`). Único vector: imágenes Unsplash sin `referrerPolicy`/`crossOrigin` — de bajo riesgo; considerar `referrerPolicy="no-referrer"` si hay política de privacidad, o SRI no aplicable a `<img>`. Hash `#/producto/:id` se busca por equality exacta, sin inyección de HTML.
- **Accesibilidad base:** `alt` en todas las imágenes con nombre+categoría, `label htmlFor` en los 6 formularios, `aria-label` en logo/nav/burger/«Ver nombre», botones con texto (no solo iconos), `loading="lazy"`, idioma `lang="es-MX"`. Fallos: H-02 (`aria-expanded`), H-03 (foco), H-04 (contraste chip/CTA), H-11 (motion).

---

## 5. Lista de fixes requeridos (para PASS total)

### Bloqueantes (corregir antes de QA PASS funcional/accesible)
1. **H-02** Hamburguesa a estado React + `aria-expanded`/`aria-controls` + cierre `Escape`/click tras navegación.
2. **H-03** `:focus-visible` en `.burger`, `.logo-btn`, `.cat-card`, `.card-img`, `.nav a`.
3. **H-04** Contraste chip a ≥4.5:1; documentar excepción o oscurecer verde WhatsApp.
4. **AC-09** Ejecutar y adjuntar evidencia de `npm run build` (exit 0) y `npm run lint` (exit 0). Sin esto AC-09/T-01/T-02 no pueden pasar.

### Recomendados (no bloquean MVP pero deben corregirse)
5. **H-01** Retirar clase `show` muerta.
6. **H-05..H-08** Unificar fuente hash/estado; `key={product.id}` en `ProductDetail`; revisar `overflow-x:hidden`; reemplazar `<a href="#">` por botones/enlaces nativos.
7. **H-10** Diversificar variantes (usar las 6) y corregir copy «más de 120»; alinear etiquetas «Descanso/Auxiliares» con F-04 o actualizar spec.
8. **H-11** Respetar `prefers-reduced-motion` en `scroll-behavior`/`scrollIntoView`.
9. **H-12** Borrar `assets/hero.png` muerto o integrarlo como imagen hero del spec §4.2; añadir `referrerPolicy="no-referrer"` a imágenes externas.
10. **H-09 (opcional)** Índice de búsqueda precomputado + `useDeferredValue` si crece el catálogo.

---

## 6. Veredicto global

**PASS** en datos (120/7/2), URLs externas, marca oficial, filtros/búsqueda/detalle/WhatsApp y paleta (con 2 excepciones documentadas). **FAIL parcial** en accesibilidad (H-02, H-03, H-04) y **no verificado** en build/lint (AC-09). Arquitectura y seguridad **PASS**. Tras aplicar fixes 1-4 se considera apto para QA de navegador (AC-08 a 375/1280px) y cierre de AC-10 con tabla QA en `reports/qa-report.md`.
