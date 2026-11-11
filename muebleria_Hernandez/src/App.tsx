import { useEffect, useState } from 'react';
import { PRODUCTS } from './data/products';
import { Header } from './components/Header';
import { Home } from './components/Home';
import { Catalog } from './components/Catalog';
import { ProductDetail } from './components/ProductDetail';
import './App.css';

/** Vista actual de la app; se deriva del hash de la URL. */
type View =
  | { name: 'home' }
  | { name: 'catalog'; cat?: string }
  | { name: 'detail'; id: string };

/** Lee el hash de la URL (`#/catalogo?cat=...`, `#/producto/:id`) para obtener la vista actual. */
function parseHash(): View {
  const h = window.location.hash || '#';
  if (h.startsWith('#/producto/')) return { name: 'detail', id: h.replace('#/producto/', '') };
  if (h.startsWith('#/catalogo')) {
    const qs = new URLSearchParams(h.split('?')[1] ?? '');
    return { name: 'catalog', cat: qs.get('cat') ?? undefined };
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

  // Actualiza el hash y el estado para navegar a la vista home.
  const goHome = () => { window.location.hash = '#'; setView({ name: 'home' }); };
  // Actualiza el hash y el estado al catálogo, incluyendo la categoría cuando aplica.
  const goCatalog = (cat?: string) => {
    window.location.hash = cat ? `#/catalogo?cat=${encodeURIComponent(cat)}` : '#/catalogo';
    setView({ name: 'catalog', cat });
  };
  // Actualiza el hash y el estado al detalle del producto indicado.
  const goDetail = (id: string) => {
    window.location.hash = `#/producto/${id}`;
    setView({ name: 'detail', id });
  };

  const product = view.name === 'detail' ? PRODUCTS.find((p) => p.id === view.id) : undefined;

  return (
    <div className="app">
      <Header view={view.name} onHome={goHome} onCatalog={() => goCatalog()} />
      <main className="container">
        {view.name === 'home' && <Home onCatalog={(c) => goCatalog(c)} onDetail={goDetail} />}
        {view.name === 'catalog' && (
          <Catalog key={view.cat ?? 'all'} onDetail={goDetail} initialCategory={view.cat ?? ''} />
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
