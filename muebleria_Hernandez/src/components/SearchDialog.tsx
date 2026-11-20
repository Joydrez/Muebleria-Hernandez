import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, COLOR_VARIANTS, PRODUCTS, type BranchId } from '../data/products';
import { filterProducts, type Filters, type Order } from '../utils/search';
import { useSearchHistory } from '../hooks/useSearchHistory';
import { ProductCard } from './ProductCard';
import { HistoryTags } from './HistoryTags';

/** Criterios de filtrado compartidos con el Catálogo. */
export type DialogFilters = Filters;

type Props = {
  open: boolean;
  q: string;
  onQChange: (q: string) => void;
  onClose: () => void;
  onSearch: (q: string, filters: DialogFilters) => void;
  onSelectProduct: (id: string) => void;
};

/** Número máximo de coincidencias mostradas en la ventana de búsqueda. */
const MAX_RESULTS = 4;

export function SearchDialog({ open, q, onQChange, onClose, onSearch, onSelectProduct }: Props) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const onCloseRef = useRef(onClose);
  const onSearchRef = useRef(onSearch);
  const onSelectProductRef = useRef(onSelectProduct);
  const { items: history, add: addHistory, remove: removeHistory } = useSearchHistory(q);

  const [cat, setCat] = useState('');
  const [color, setColor] = useState('');
  const [branch, setBranch] = useState<BranchId | ''>('');
  const [order, setOrder] = useState<Order>('destacados');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      dialog.showModal();
      inputRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
    const handleNativeClose = () => onCloseRef.current();
    dialog.addEventListener('close', handleNativeClose);
    return () => {
      dialog.removeEventListener('close', handleNativeClose);
      if (dialog.open) dialog.close();
    };
  }, [open]);

  const results = useMemo(
    () => (q.trim() ? filterProducts(PRODUCTS, q, cat, branch, order, color).slice(0, MAX_RESULTS) : []),
    [q, cat, branch, order, color],
  );

  const execute = () => {
    const t = q.trim();
    // No se ejecuta ninguna búsqueda con el campo vacío o solo con espacios.
    if (!t) return;
    addHistory(t);
    onSearchRef.current(t, { cat, branch, order, color });
    onCloseRef.current();
  };

  const handleSelectTag = (tag: string) => {
    onQChange(tag);
  };

  const handleRemoveTag = (tag: string) => {
    removeHistory(tag);
    if (q === tag) onQChange('');
  };

  const handleSelectResult = (id: string) => {
    onSelectProductRef.current(id);
    onCloseRef.current();
  };

  return (
    <dialog
      ref={dialogRef}
      className="search-dialog"
      onClick={(e) => {
        if (e.target === dialogRef.current) onCloseRef.current();
      }}
    >
      <button type="button" className="search-dialog-close" aria-label="Cerrar búsqueda" onClick={() => onCloseRef.current()}>
        ×
      </button>
      <div className="search-dialog-inner">
        <form
          className="search-dialog-search"
          onSubmit={(e) => {
            e.preventDefault();
            execute();
          }}
        >
          <input
            ref={inputRef}
            id="search-dialog"
            type="search"
            placeholder="Buscar producto"
            value={q}
            onChange={(e) => onQChange(e.target.value)}
          />
          <button type="submit" className="btn" aria-label="Buscar" disabled={!q.trim()}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
        </form>

        <div className="search-dialog-tools">
          <div className="search-dialog-filters">
            <button type="button" className="btn ghost" onClick={() => setShowFilters((v) => !v)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 3H2l8 9.46A2 2 0 0 0 12 5.12l8-2.46A2 2 0 0 0 22 3z" />
              </svg>
              Filtro
            </button>
            {showFilters ? (
              <div className="search-dialog-filter-options">
                <div className="search-dialog-filter-row">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`chip-btn${cat === c ? ' active' : ''}`}
                      onClick={() => setCat(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="search-dialog-filter-row">
                  {COLOR_VARIANTS.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      className={`chip-btn${color === c.code ? ' active' : ''}`}
                      onClick={() => setColor((prev) => (prev === c.code ? '' : c.code))}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
                <div className="search-dialog-filter-row">
                  <label htmlFor="search-filter-branch">Sucursal</label>
                  <select
                    id="search-filter-branch"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value as BranchId | '')}
                  >
                    <option value="">Ambas</option>
                    <option value="centro">Sucursal Centro [DEMO]</option>
                    <option value="sur">Sucursal Sur [DEMO]</option>
                  </select>
                </div>
                <div className="search-dialog-filter-row">
                  <label htmlFor="search-filter-order">Ordenar</label>
                  <select id="search-filter-order" value={order} onChange={(e) => setOrder(e.target.value as Order)}>
                    <option value="destacados">Destacados</option>
                    <option value="precio-asc">Precio: menor a mayor</option>
                    <option value="precio-desc">Precio: mayor a menor</option>
                    <option value="nombre">Nombre A–Z</option>
                  </select>
                </div>
              </div>
            ) : null}
          </div>
          <HistoryTags items={history} onSelect={handleSelectTag} onRemove={handleRemoveTag} />
        </div>
        <div className="search-dialog-results">
          {q.trim() && results.length === 0 ? (
            <div className="empty">
              <p>No hay productos que coincidan con tu búsqueda.</p>
            </div>
          ) : null}
          {results.length > 0 ? (
            <div className="grid">
              {results.map((p) => (
                <ProductCard key={p.id} p={p} onDetail={handleSelectResult} variant="quick" />
              ))}
            </div>
          ) : null}
        </div>

        <div className="search-dialog-more">
          <button type="button" className="btn ghost" onClick={execute}>
            Mostrar más resultados
          </button>
        </div>
      </div>
    </dialog>
  );
}
