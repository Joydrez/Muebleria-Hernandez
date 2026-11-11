import { PRODUCTS, CATEGORIES, BRANCHES } from '../data/products';
import { ProductCard } from './ProductCard';

type Props = {
  /** Navega al catálogo, opcionalmente con una categoría preseleccionada. */
  onCatalog: (cat?: string) => void;
  /** Abre el detalle del producto indicado. */
  onDetail: (id: string) => void;
};

export function Home({ onCatalog, onDetail }: Props) {
  const featured = PRODUCTS.filter((p) => p.featured);
  // Solo se muestran en la portada los productos marcados con "featured".
  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <h1>Bodega de Muebles Hernández — Muebles para tu hogar, con respaldo</h1>
          <p>Bodega de Muebles Hernández — {PRODUCTS.length} modelos en salas, recámaras, comedores y más. Cotiza hoy por WhatsApp.</p>
          <div className="row">
            <button type="button" className="btn" onClick={() => onCatalog()}>
              Ver catálogo
            </button>
            <a className="btn ghost" href="#sucursales" onClick={(e) => { e.preventDefault(); document.getElementById('sucursales')?.scrollIntoView({ behavior: 'smooth' }); }}>
              Nuestras sucursales
            </a>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>Categorías</h2>
        <div className="cat-grid">
          {CATEGORIES.map((c) => (
            <button key={c} type="button" className="cat-card" onClick={() => onCatalog(c)}>
              {c}
            </button>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Destacados</h2>
        <div className="grid">
          {featured.map((p) => (
            <ProductCard key={p.id} p={p} onDetail={onDetail} />
          ))}
        </div>
      </section>

      <section className="section alt" id="sucursales">
        <h2>Sucursales [DEMO]</h2>
        <div className="branches">
          {Object.values(BRANCHES).map((b) => (
            <article key={b.id} className="branch card-flat">
              <h3>{b.name}</h3>
              <p>{b.address}</p>
              <p>{b.hours}</p>
              <p>WhatsApp demo: {b.phone}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
