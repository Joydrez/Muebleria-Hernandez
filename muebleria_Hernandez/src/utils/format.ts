/** Formatea un precio como moneda MXN sin decimales (precios enteros en datos demo). */
export const fmtPrice = (n: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n);

/** Normaliza texto para búsqueda: quita acentos y convierte a minúsculas. */
export const normalize = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Construye el enlace de WhatsApp (wa.me) con el mensaje de cotización codificado. */
export function whatsappUrl(phone: string, msg: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

/** Arma el mensaje de cotización que se envía por WhatsApp al cliente. */
export function productMessage(name: string, price: number, skuColor: string, branchName: string): string {
  return `Hola, me interesa este producto:
${name} (${skuColor})
Precio: ${fmtPrice(price)}
Sucursal: ${branchName}
¿Me pueden dar más información?`;
}
