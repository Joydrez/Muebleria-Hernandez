import { useMemo, useState } from 'react';
import { PRODUCTS, CATEGORIES, BRANCHES, COLOR_VARIANTS, type BranchId } from '../data/products';
import { normalize } from '../utils/format';
import { ProductCard } from './ProductCard';

/** Criterios de ordenación disponibles en el catálogo. */
export type Order = 'destacados' | 'precio-asc' | 'precio-desc' | 'nombre';

type Props = {
  /** Callback para abrir el detalle de un producto desde una tarjeta. */
  onDetail: (id: string) => void;
  /** Búsqueda inicial aplicada al montar la vista. */
  initialQuery?: string;
  /** Categoría inicial seleccionada (vacía = todas). */
  initialCategory?: string;
};

export function Catalog({ onDetail, initialQuery = '', initialCategory = '' }: Props) {
  const [q, setQ] = useState(initialQuery);
  const [cat, setCat] = useState(initialCategory);
  const [branch, setBranch] = useState<'' | BranchId>('');
  const [order, setOrder] = useState<Order>('destacados');

  const filtered = useMemo(() => {
    const n = normalize(q);
    // Filtra por categoría, sucursal y coincidencia de texto (nombre, descripción, categoría o SKU).
    let list = PRODUCTS.filter((p) => {
      const okCat = !cat || p.category === cat;
      const okBranch = !branch || p.branch === branch;
      const okQ =
        !n ||
        normalize(p.name).includes(n) ||
        normalize(p.description).includes(n) ||
        normalize(p.category).includes(n) ||
        normalize(p.sku).includes(n);
      return okCat && okBranch && okQ;
    });
    // Aplica el ordenamiento seleccionado (destacados, precio o nombre).
    switch (order) {
      case 'precio-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'precio-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'nombre':
        // Ordena alfabéticamente con locale nativo en español.
        list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'es'));
        break;
      default:
        break;
    }
    return list;
  }, [q, cat, branch, order]);

  return (
    <section className="catalog">
      <h2>Catálogo</h2>
      <div className="toolbar">
        <div className="field">
          <label htmlFor="search">Buscar</label>
          <input
            id="search"
            type="search"
            placeholder="Silla, sofá, comedor…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="category">Categoría</label>
          <select id="category" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Todas</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="branch">Sucursal</label>
          <select id="branch" value={branch} onChange={(e) => setBranch(e.target.value as '' | BranchId)}>
            <option value="">Ambas</option>
            {Object.values(BRANCHES).map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="order">Ordenar</label>
          <select id="order" value={order} onChange={(e) => setOrder(e.target.value as Order)}>
            <option value="destacados">Destacados</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
            <option value="nombre">Nombre A–Z</option>
          </select>
        </div>
      </div>
      <p className="count">{filtered.length} productos</p>
      {filtered.length === 0 ? (
        <div className="empty">
          <p>No hay productos que coincidan con tu búsqueda.</p>
          <button type="button" className="btn" onClick={() => { setQ(''); setCat(''); setBranch(''); setOrder('destacados'); }}>
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="grid">
          {filtered.map((p) => (
            <ProductCard key={p.id} p={p} onDetail={onDetail} />
          ))}
        </div>
      )}
      <p className="hint">Colores: {COLOR_VARIANTS.map((c) => c.label).join(', ')}.</p>
    </section>
  );
}
