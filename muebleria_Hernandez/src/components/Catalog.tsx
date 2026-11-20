import { useMemo, useState } from 'react';
import { BRANCHES, CATEGORIES, COLOR_VARIANTS, PRODUCTS, type BranchId } from '../data/products';
import { filterProducts, type Order } from '../utils/search';
import { useSearchHistory } from '../hooks/useSearchHistory';
import { ProductCard } from './ProductCard';
import { HistoryTags } from './HistoryTags';

type Props = {
  /** Callback para abrir el detalle de un producto desde una tarjeta. */
  onDetail: (id: string) => void;
  /** Búsqueda inicial aplicada al montar la vista. */
  initialQuery?: string;
  /** Categoría inicial seleccionada (vacía = todas). */
  initialCategory?: string;
  /** Sucursal inicial seleccionada (vacía = ambas). */
  initialBranch?: BranchId | '';
  /** Orden inicial seleccionado. */
  initialOrder?: Order;
  /** Color inicial seleccionado (código o etiqueta, '' = todos). */
  initialColor?: string;
};

export function Catalog({
  onDetail,
  initialQuery = '',
  initialCategory = '',
  initialBranch = '',
  initialOrder = 'destacados',
  initialColor = '',
}: Props) {
  const [q, setQ] = useState(initialQuery);
  const [cat, setCat] = useState(initialCategory);
  const [branch, setBranch] = useState<BranchId | ''>(initialBranch);
  const [color, setColor] = useState(initialColor);
  const [order, setOrder] = useState<Order>(initialOrder);
  const { items: history, remove: removeHistory } = useSearchHistory(q);

  const filtered = useMemo(() => filterProducts(PRODUCTS, q, cat, branch, order, color), [q, cat, branch, order, color]);

  const handleRemoveTag = (tag: string) => {
    removeHistory(tag);
    if (q === tag) setQ('');
  };

  const handleClear = () => {
    setQ('');
    setCat('');
    setColor('');
    setBranch('');
    setOrder('destacados');
  };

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
          <HistoryTags items={history} onSelect={setQ} onRemove={handleRemoveTag} />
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
          <select id="branch" value={branch} onChange={(e) => setBranch(e.target.value as BranchId | '')}>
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
          <button type="button" className="btn" onClick={handleClear}>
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
