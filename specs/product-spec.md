# PRODUCT SPEC — Bodega de Muebles Hernández · Prototipo de Catálogo Web

> Todos los datos de negocio (precios, sucursales, teléfonos) son **FICTICIOS** y marcados como datos de demostración. La marca oficial es **Bodega de Muebles Hernández**; el logotipo proporcionado es referencia oficial y no debe rediseñarse. Ver `design-spec.md` para la identidad visual aprobada.

## 1. Objetivo del producto
Demostrar un catálogo web profesional, navegable y responsive para una mueblería con dos sucursales, que permita explorar más de 100 productos, filtrar, buscar y solicitar cotización por WhatsApp, sin pagos ni backend. **Objetivo visual:** transmitir profesionalismo, confianza y seguridad de compra (mueblería establecida, moderna y formal). Paleta base: blanco cálido `#F7F6F2`, blanco `#FFFFFF` y grafito `#292929`; acento madera `#B58A57`; colores del logotipo (amarillo, azul, rojo) solo para identidad puntual. Ver `design-spec.md`.

## 2. Usuarios y necesidades
- **Visitante (cliente final)**: explorar productos, comparar precios, ver detalle, contactar por WhatsApp. Necesita: velocidad, claridad de precios, fotos, sucursales.
- **Dueño / vendedor**: mostrar identidad visual, captar leads por WhatsApp con contexto del producto y la sucursal.
- **Equipo de demo**: presentar el prototipo sin servidor.

## 3. Funcionalidades y restricciones

### Funcionalidades (Must)
| ID | Funcionalidad | Descripción |
|----|---------------|-------------|
| F-01 | Home | Identidad visual, hero, categorías destacadas, sucursales, footer |
| F-02 | Catálogo | Grid de tarjetas (>100 productos demo) |
| F-03 | Tarjeta | Foto, nombre, precio con formato MXN, descripción corta, categoría, botón cotizar |
| F-04 | Categorías | Filtro por categoría: Salas, Recámaras, Comedores, Escritorios, Muebles de descanso, Muebles auxiliares, Oficina |
| F-05 | Búsqueda | RF-001: Texto libre, insensible a mayúsculas/acentos, sobre nombre + descripción + categoría (+ SKU); ventana `SearchDialog` en Header con coincidencias dinámicas (máx. 5), redirección a Catálogo con criterio/filtros, filtros reutilizados y historial de búsquedas (localStorage, máx. 4 tags). |
| F-06 | Detalle | Vista individual: foto grande, descripción completa, precio, categoría, sucursal, SKU, botón WhatsApp |
| F-07 | WhatsApp | Enlace `https://wa.me/<numero>?text=<mensaje codificado>` con producto, precio y sucursal |
| F-08 | Sucursal | Selector sucursal: Sucursal Centro / Sucursal Sur (ambas **[DEMO]**) |
| F-09 | Responsive | Mobile-first, 1 col móvil, 2 tablet, 3-4 desktop; menú hamburguesa |
| F-10 | Vacíos/legibilidad | Estado sin resultados, conteo de productos, orden por precio/nombre |

### Restricciones
- R-01: Sin pagos, inventario, ERP, auth, backend ni base de datos (solo datos locales demo).
- R-02: Sin router ni dependencias nuevas sin justificar. Estado local en React. Se acepta `react-router-dom` solo si el implementador justifica que el hash-state degrada la demo; por defecto vistas por estado + hash.
- R-03: Simplicidad y calidad visual > features extra. Prohibido scope creep.
- R-04: Todo precio en MXN con formato `Intl.NumberFormat('es-MX', {style:'currency', currency:'MXN'})`.
- R-05: Números WhatsApp ficticios con prefijo `5215500003xxx` **[DEMO]**.
- R-06: Accesibilidad mínima: alt en imágenes, labels en inputs, foco visible, contraste AA en texto principal.

### Fuera de alcance
Pagos, carrito funcional con checkout, stock real, login, panel admin, SEO avanzado, i18n.

## 4. Estructura de páginas y componentes
- `Header`: logo + nav (Inicio, Catálogo, Sucursales) + badge sucursal + campo de búsqueda que dispara el `SearchDialog` (RF-001).
- `Home`: hero, strip de categorías, destacados, por qué elegirnos, sucursales, footer.
- `Catálogo`: barra búsqueda + select categoría + select sucursal + select orden + grid + estado vacío + historial de búsquedas (tags).
- `ProductoDetail`: galería simple (1 imagen), datos, CTA WhatsApp, volver.
- `ProductCard`: imagen, nombre, descripción corta (2 líneas), precio, categoría chip, botón.
- `Footer`: datos demo, disclaimer "Prototipo con fines de demostración".

## 5. Criterios de aceptación verificables (AC)
- **AC-01** La app carga Home con título **Bodega de Muebles Hernández** y la palabra Catálogo/Ver catálogo.
- **AC-02** El grid renderiza ≥100 productos (contar tarjetas).
- **AC-03** Cada tarjeta muestra nombre, precio MXN válido y enlace/CTA WhatsApp.
- **AC-04** Filtrar por categoría muestra solo productos de esa categoría y actualiza el contador.
- **AC-05** Búsqueda "silla" restringe a productos cuya nombre/descripción/categoría la contenga (insensible a acentos).
- **AC-06** Clic en tarjeta abre detalle con nombre, precio, descripción y CTA WhatsApp con `wa.me` y mensaje codificado con el nombre del producto.
- **AC-07** Cambiar sucursal actualiza el número/mensaje de WhatsApp.
- **AC-08** A 375px no hay scroll horizontal y el nav es hamburguesa; a 1280px grid ≥3 columnas.
- **AC-09** `npm run build` y `npm run lint` pasan (exit 0).
- **AC-10** Cada funcionalidad F-01..F-10 se mapea a al menos una prueba PASS en el reporte QA.
- **AC-11** Al hacer click en el campo de búsqueda del Header se despliega el `SearchDialog` (elemento `<dialog>` con `showModal()`), bloqueando el resto de la página; se cierra con botón X, click fuera o Escape.
- **AC-12** En el `SearchDialog`, las coincidencias se actualizan dinámicamente con cada modificación del texto (onChange) y se limitan a 5 productos; ejecutar búsqueda (Enter o botón lupa) redirige a `Catalog` con el criterio (y filtros) aplicados; seleccionar una coincidencia redirige a `ProductoDetail`.
- **AC-13** El historial de búsquedas persiste en `localStorage` (debounce 1000 ms, dedupe, máximo 4 tags, eliminar tag actualiza estado+storage, selección de tag reutiliza el criterio); se muestra en el `SearchDialog` y en el toolbar de `Catalog`.
- **AC-14** El Filtro del `SearchDialog` reutiliza los criterios `category`, `branch` y `order` del Catálogo y la navegación al Catálogo conserva el criterio de búsqueda y los filtros aplicados.

## 6. Ambigüedades identificadas (no inventadas)
1. Marca real, logo, colores corporativos: confirmados por el cliente (Bodega de Muebles Hernández + design-spec.md). Logotipo oficial presente en `muebleria_Hernandez/src/assets/logo.jpg` — se usa sin rediseñar, solo como imagen en el header (D-03).
2. Nombres de sucursales, direcciones, horarios, teléfonos reales: desconocidos → **[DEMO]**.
3. Precios reales, SKU, descripciones: desconocidos → datos sintéticos deterministas. Variantes identificadas como `SKU-Color` (ej. `MH-0001-NOG`).
4. ¿Enlace o vista detalle con router? → estado + hash para simplicidad.
5. ¿Dominio/precio con IVA o sin IVA? → precio mostrado como "MXN" sin aclaración fiscal; disclaimer demo.
6. Estrategia fotográfica: **resuelta (D-01)** — URLs externas genéricas de muebles como ejemplos; la demo requiere internet y las fotos no retratan productos reales.

## 7. Datos de demostración
Generación determinista (seed fijo) de 120 productos: 7 categorías, nombres compuestos por material+pieza+modelo, precios 999–49,999 MXN, descripción breve. SKU `MH-0001..MH-0120`. **Variantes por SKU-color:** cada producto admite variantes identificadas como `SKU-Color` (ej. `MH-0001-NOG` = SKU MH-0001, color Nogal; `MH-0001-BLA` = Blanco). El detalle debe mostrar la variante SKU-color seleccionada (o la variante base) y el mensaje WhatsApp debe incluir SKU-color. Imágenes: **URLs externas genéricas de muebles como ejemplos** (D-01) — fotos ilustrativas, no reales. El logotipo oficial se carga desde `src/assets/logo.jpg` sin modificación.
