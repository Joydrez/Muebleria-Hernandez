# DESIGN SPEC — Bodega de Muebles Hernández (Prototipo de Catálogo)

> Fuente de identidad aprobada por el cliente. Marca oficial: **Bodega de Muebles Hernández**. Logotipo: el proporcionado por el cliente es la **referencia oficial — no rediseñar ni alterar**. Si el logotipo cambia, este spec se actualiza.

## 1. Objetivo visual
Transmitir **profesionalismo, confianza y seguridad de compra**. La página debe parecer la de una mueblería establecida, moderna y formal. Nada de saturación decorativa: sobriedad, orden y jerarquía comercial.

## 2. Paleta de colores (tokens)

### Paleta base (superficies + texto)
| Token | Hex | Uso |
|---|---|---|
| `--bg-warm` | `#F7F6F2` | Fondo principal / secciones alternas |
| `--bg-white` | `#FFFFFF` | Tarjetas, header, formularios |
| `--ink` | `#292929` | Texto principal, titulares |
| `--ink-60` | `#6B6B6B` | Texto secundario (mantener contraste AA) |
| `--border` | `#E8E5DE` | Bordes, divisores |

### Acento secundario (madera)
| Token | Hex | Uso |
|---|---|---|
| `--wood` | `#B58A57` | Badges, underline de sección, chips activos, acentos puntuales |
| `--wood-dark` | `#9A7346` | Hover de elementos en madera, texto de acento |

### Colores del logotipo (solo identidad puntual)
- **Amarillo / azul / rojo originales del logotipo**: reservados para el logo y acentos de identidad muy puntuales (ej. detalle de estado “destacado” o micro-detalle de marca). **Prohibido** usarlos como fondo de secciones, tarjetas, botones primarios o navegación.
- Objetivo: que el logo se reconozca, sin que la interfaz se vuelva multicolor.

### Estados
- Primario: grafito `#292929` sobre blanco (botones), blanco sobre grafito.
- CTA WhatsApp: verde `#147A33` (solo botón WhatsApp, independiente de la paleta de marca). *Nota: se oscureció desde `#1FAF4E` para alcanzar contraste AA (blanco sobre verde ≥ 4.5:1) según code-review H-04 y QA AC-D4; `#1FAF4E` quedaba ≈ 2.9:1.*
- Éxito/aviso/error: seguir convenciones estándar, sin deuda visual.

## 3. Tipografía
- Familia: **sans-serif del sistema** (`system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`). Sin webfont externa para un prototipo (velocidad/offline).
- Escala: H1 32–40px / H2 22–26px / cuerpo 15–16px / caption 13px. Interlineado 1.5 cuerpo.
- Titulares: peso 600–700, sin itálicas, jerarquía por tamaño/peso/tracking, **no por color**.

## 4. Componentes visuales

### 4.1 Header
Blanco, **solo el logotipo oficial** a la izquierda (sin rediseñar, sin texto adicional — D-03: solo deja el logo sin texto adicional), nav grafito, fondo blanco con borde inferior. En móvil: hamburguesa.
- **Búsqueda (RF-001):** campo de búsqueda en el header que, al activarse (click sobre el `nav-field`), dispara el `SearchDialog`. PC: el diálogo se posiciona inmediatamente debajo del campo, dimensionado máximo 1000×500 px y adaptable a pantallas menores; móvil: ocupa el total del viewport. Bloquea la interacción con el resto de la página mientras permanece abierto (`showModal()`). Cierre: botón X, click fuera del diálogo o Escape.

### 4.2 Hero (Home)
Fondo `#F7F6F2`, titular grafito de confianza (“Muebles para tu hogar, con respaldo”), subtítulo secundario, CTA primario grafito + CTA secundario con borde madera. Fotografía realista de interior amplia (ver §5).

### 4.3 Tarjeta de producto
Blanco, borde `#E8E5DE`, foto realista 4:3, nombre grafito 15px, descripción 2 líneas `#6B6B6B`, precio grafito 16px bold, chip de categoría con acento madera tenue, bloque de sucursal y botón WhatsApp verde.

### 4.4 Catálogo
Barra de filtros blanca: búsqueda, categoría (píldoras/chips — activo en madera tenue), sucursal, orden. Grid 1/2/3–4 columnas según breakpoint. Estado vacío grafito tenue. Incluye historial de búsquedas como etiquetas (tags) con botón X, máximo 4 entradas en 2 líneas, persistido en `localStorage`.

### 4.5 Detalle
Foto grande, título + precio, descripción completa, especificación (SKU, categoría, sucursal), CTA WhatsApp + volver.

### 4.6 Footer
Grafito `#292929` sobre blanco invertido, sucursales con datos [DEMO], disclaimer de prototipo.

## 5. Fotografía
- Estilo: muebles e interiores **realistas**, luz natural, fondos limpios.
- ✅ **D-01 cerrada (autorizada): URLs externas** con fotos genéricas de muebles como ejemplos (Unsplash/Picsum u otra fuente genérica). La demo requiere internet; las fotos no retratan el producto real (datos sintéticos).
- Cada foto lleva `alt` con nombre del producto + categoría.

## 6. Motion, espaciado y patrones
- Espaciado amplio: secciones 64–96px, separación de tarjetas 20–24px, padding de tarjeta 16–20px.
- Radio: 12px en tarjetas, 999px en chips/botones pill.
- Transiciones suaves (≤ 200ms) en hover/foco; `prefers-reduced-motion` respetado.
- Foco visible: outline 2px `--wood` con offset 2px.
- Responsive: 375px 1 col + hamburguesa; ~768px 2 cols; ≥1100px 3–4 cols. Sin scroll horizontal.

## 7. Criterios de diseño verificables (AC-D)
- **AC-D1** Ningún botón primario, fondo de sección o tarjeta usa amarillo/azul/rojo saturados como base.
- **AC-D2** Fondos verificables en `#F7F6F2`/`#FFFFFF` y texto en `#292929`; acentos en `#B58A57`.
- **AC-D3** Logotipo sin deformar: no se recolorea, no se reacompone, `alt="Bodega de Muebles Hernández"`.
- **AC-D4** Contraste de texto principal ≥ 4.5:1, secundario ≥ 3:1 para ≥ 18px.
- **AC-D5** Las fotografías transmiten muebles/interiores (no ilustración geométrica abstracta) — condicionado a D-01.
- **AC-D6** Todo CTA de compra/cotización es WhatsApp verde; no hay botones de “comprar” sin WhatsApp.

## 8. Decisiones visuales (resueltas)
- **D-01 cerrada:** URL externas genéricas de muebles como ejemplos (ver §5). Requiere internet; fotos ilustrativas no reales.
- **D-02 cerrada:** el logotipo oficial está en `src/assets/logo.jpg`. Debe usarse tal cual (sin rediseñar, recolorear ni deformar). `alt="Bodega de Muebles Hernández"`.
- **D-03 cerrada:** la cabecera muestra **solo el logo**, sin texto adicional junto a él.
