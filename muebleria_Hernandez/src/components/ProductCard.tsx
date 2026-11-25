import type { Product } from "../data/products";
import { fmtPrice, whatsappUrl, productMessage } from "../utils/format";
import { BRANCHES } from "../data/products";

type Props = {
  /** Producto a mostrar en la tarjeta. */
  p: Product;
  /** Callback para abrir el detalle del producto. */
  onDetail: (id: string) => void;
  /** Índice de la variante (SKU-Color) a mostrar; por defecto la primera. */
  variantIdx?: number;
  /** 'quick' muestra solo la imagen y el precio (SearchDialog, RF-001). */
  variant?: "default" | "quick";
};

export function ProductCard({
  p,
  onDetail,
  variantIdx = 0,
  variant = "default",
}: Props) {
  // Variante rápida (SearchDialog): imagen + nombre + precio.
  if (variant === "quick") {
    return (
      <article className="card card-quick">
        <button
          type="button"
          className="card-img"
          onClick={() => onDetail(p.id)}
          aria-label={`Ver ${p.name}`}
        >
          <img src={p.image} alt={`${p.name} — ${p.category}`} loading="lazy" />
        </button>
        <div className="card-body">
          <h3>
            <button
              type="button"
              onClick={() => onDetail(p.id)}
              className="link-btn"
            >
              {p.name}
            </button>
          </h3>
          <p className="price">{fmtPrice(p.price)}</p>
        </div>
      </article>
    );
  }
  // Índice de variante cíclico: si variantIdx supera la cantidad de colores, reinicia.
  const skuColor = p.variants[variantIdx % p.variants.length] ?? p.sku;
  // Enlace de cotización por WhatsApp con el teléfono y mensaje del producto.
  const link = whatsappUrl(
    BRANCHES[p.branch].phone,
    productMessage(p.name, p.price, skuColor, BRANCHES[p.branch].name),
  );
  return (
    <article className="card">
      <button
        type="button"
        className="card-img"
        onClick={() => onDetail(p.id)}
        aria-label={`Ver ${p.name}`}
      >
        <img src={p.image} alt={`${p.name} — ${p.category}`} loading="lazy" />
      </button>
      <div className="card-body">
        <span className="chip">{p.category}</span>
        <div className="card-body-top">
          <h3>
            <button
              type="button"
              onClick={() => onDetail(p.id)}
              className="link-btn"
            >
              {p.name}
            </button>
          </h3>
          <p className="short">{p.short}</p>
        </div>
        <div className="card-body-bottom">
          <p className="sku">SKU: {skuColor}</p>
          <p className="price">{fmtPrice(p.price)}</p>
          <p className="branch">{BRANCHES[p.branch].name}</p>
          <a
            className="wa-btn"
            href={link}
            target="_blank"
            rel="noopener noreferrer"
          >
            Cotizar por WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}
