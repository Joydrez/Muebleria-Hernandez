import { useState } from 'react';
import { BRANCHES, COLOR_VARIANTS, type Product, type BranchId } from '../data/products';
import { fmtPrice, whatsappUrl, productMessage } from '../utils/format';

type Props = {
  /** Producto a mostrar en el detalle. */
  p: Product;
  /** Regresa al catálogo. */
  onBack: () => void;
  /** Regresa al catálogo. */
  onCatalog: () => void;
};

export function ProductDetail({ p, onBack, onCatalog }: Props) {
  // Sucursal inicial: la que tiene asignado el producto en el catálogo.
  const [branch, setBranch] = useState<BranchId>(p.branch);
  // Índice de variante inicial: se usa la primera variante (SKU-Color) del producto.
  // El estado guarda el índice dentro del arreglo, no el valor seleccionado en el <select>.
  const [variantIdx, setVariantIdx] = useState(0);
  // Variante seleccionada (SKU-Color); si no existe, se usa el SKU base.
  const skuColor = p.variants[variantIdx] ?? p.sku;
  // Cotización por WhatsApp con la sucursal seleccionada.
  const link = whatsappUrl(BRANCHES[branch].phone, productMessage(p.name, p.price, skuColor, BRANCHES[branch].name));
  return (
    <section className="detail">
      <button type="button" className="btn ghost" onClick={onCatalog}>
        ← Volver al catálogo
      </button>
      <div className="detail-grid">
        <img src={p.image} alt={`${p.name} — ${p.category}`} className="detail-img" />
        <div>
          <span className="chip">{p.category}</span>
          <h2>{p.name}</h2>
          <p className="price big">{fmtPrice(p.price)}</p>
          <p>{p.description}</p>
          <dl className="specs">
            <div><dt>SKU</dt><dd>{skuColor}</dd></div>
            <div><dt>Categoría</dt><dd>{p.category}</dd></div>
            <div><dt>Precios en</dt><dd>MXN (datos demo)</dd></div>
          </dl>
          <div className="field">
            <label htmlFor="variant">Variante (SKU-Color)</label>
            <select id="variant" value={skuColor} onChange={(e) => setVariantIdx(p.variants.indexOf(e.target.value))}>
              {p.variants.map((v) => (
                <option key={v} value={v}>
                  {v} — {COLOR_VARIANTS.find((c) => v.endsWith(`-${c.code}`))?.label ?? ''}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="branch-detail">Sucursal</label>
            <select id="branch-detail" value={branch} onChange={(e) => setBranch(e.target.value as BranchId)}>
              {Object.values(BRANCHES).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <p className="muted">{BRANCHES[branch].address} · {BRANCHES[branch].hours}</p>
          <a className="wa-btn big" href={link} target="_blank" rel="noopener noreferrer">
            Cotizar por WhatsApp ({skuColor})
          </a>
          <button type="button" className="btn ghost" onClick={onBack}>
            Volver
          </button>
        </div>
      </div>
    </section>
  );
}
