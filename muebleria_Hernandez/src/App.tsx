import { useEffect, useState } from 'react';
import { PRODUCTS } from './data/products';
import type { BranchId } from './data/products';
import type { Order } from './utils/search';
import { Header } from './components/Header';
import { Home } from './components/Home';
import { Catalog } from './components/Catalog';
import { ProductDetail } from './components/ProductDetail';
import type { DialogFilters } from './components/SearchDialog';
import './App2.css';

/** Vista actual de la app; se deriva del hash de la URL. */
type View =
  | { name: 'home' }
  | { name: 'catalog'; cat?: string; q?: string; branch?: BranchId | ''; order?: Order; color?: string }
  | { name: 'detail'; id: string };

/** Lee el hash de la URL (`#/catalogo?cat=...`, `#/catalogo?q=...`, `#/producto/:id`) para obtener la vista actual. */
function parseHash(): View {
  const h = window.location.hash || '#';
  if (h.startsWith('#/producto/')) return { name: 'detail', id: h.replace('#/producto/', '') };
  if (h.startsWith('#/catalogo')) {
    const qs = new URLSearchParams(h.split('?')[1] ?? '');
    const branchRaw = qs.get('branch') ?? '';
    return {
      name: 'catalog',
      cat: qs.get('cat') ?? undefined,
      q: qs.get('q') ?? undefined,
      branch: (branchRaw || '') as BranchId | '',
      order: (qs.get('order') as Order) || 'destacados',
      color: qs.get('color') ?? undefined,
    };
  }
  if (h === '#sucursales') return { name: 'home' };
  return { name: 'home' };
}

function App() {
  const [view, setView] = useState<View>(() => parseHash());

  useEffect(() => {
    const onHash = () => setView(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const goHome = () => { window.location.hash = '#'; setView({ name: 'home' }); };
  const goCatalog = (cat?: string, opts?: { q?: string; branch?: BranchId | ''; order?: Order; color?: string }) => {
    const params = new URLSearchParams();
    if (cat) params.set('cat', cat);
    if (opts?.q) params.set('q', opts.q);
    if (opts?.branch) params.set('branch', opts.branch);
    if (opts?.order && opts.order !== 'destacados') params.set('order', opts.order);
    if (opts?.color) params.set('color', opts.color);
    const qs = params.toString();
    window.location.hash = qs ? `#/catalogo?${qs}` : '#/catalogo';
    setView({ name: 'catalog', cat, q: opts?.q, branch: opts?.branch, order: opts?.order, color: opts?.color });
  };
  const goDetail = (id: string) => {
    window.location.hash = `#/producto/${id}`;
    setView({ name: 'detail', id });
  };

  const product = view.name === 'detail' ? PRODUCTS.find((p) => p.id === view.id) : undefined;

  const handleSearch = (q: string, filters: DialogFilters) => {
    goCatalog(filters.cat, { q, branch: filters.branch, order: filters.order, color: filters.color });
  };

  return (
    <div className="app">
      <Header
        view={view.name}
        onHome={goHome}
        onCatalog={() => goCatalog()}
        onSearch={handleSearch}
        onDetail={goDetail}
      />
      <main className="container">
        {view.name === 'home' && <Home onCatalog={(c) => goCatalog(c)} onDetail={goDetail} />}
        {view.name === 'catalog' && (
          <Catalog
            key={`${view.q ?? ''}|${view.cat ?? ''}|${view.branch ?? ''}|${view.order ?? 'destacados'}|${view.color ?? ''}`}
            onDetail={goDetail}
            initialQuery={view.q ?? ''}
            initialCategory={view.cat ?? ''}
            initialBranch={view.branch ?? ''}
            initialOrder={view.order ?? 'destacados'}
            initialColor={view.color ?? ''}
          />
        )}
        {view.name === 'detail' &&
          (product ? (
            <ProductDetail key={product.id} p={product} onBack={() => goCatalog()} onCatalog={() => goCatalog()} />
          ) : (
            <section className="detail">
              <h2>Producto no encontrado</h2>
              <button type="button" className="btn" onClick={() => goCatalog()}>
                Volver al catálogo
              </button>
            </section>
          ))}
      </main>
      <footer className="footer">
        <p>Bodega de Muebles Hernández · Prototipo con fines de demostración [DEMO]. Precios, sucursales, teléfonos y fotos genéricas son ejemplos.</p>
      </footer>
    </div>
  );
}

export default App;
