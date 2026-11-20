import { normalize } from './format';
import { COLOR_VARIANTS, type BranchId, type Product } from '../data/products';

/** Criterios de ordenación disponibles en el catálogo y el diálogo de búsqueda. */
export type Order = 'destacados' | 'precio-asc' | 'precio-desc' | 'nombre';

/** Criterios de filtrado compartidos entre el Catálogo y el SearchDialog. */
export type Filters = {
  /** Categoría seleccionada ('' = todas). */
  cat?: string;
  /** Sucursal seleccionada ('' = ambas). */
  branch?: BranchId | '';
  /** Color seleccionado (código o etiqueta, '' = todos). */
  color?: string;
  /** Orden seleccionado. */
  order?: Order;
};

/** Indica si un producto coincide con el texto de búsqueda (nombre, descripción, categoría o SKU). */
export function matchesQuery(p: Product, rawQ: string): boolean {
  const n = normalize(rawQ);
  if (!n) return true;
  return (
    normalize(p.name).includes(n) ||
    normalize(p.description).includes(n) ||
    normalize(p.category).includes(n) ||
    normalize(p.sku).includes(n)
  );
}

/** Filtra y ordena el catálogo. `q` vacío activa el listado completo. */
export function filterProducts(
  list: Product[],
  q: string,
  cat: string,
  branch: BranchId | '',
  order: Order = 'destacados',
  color?: string,
): Product[] {
  const n = normalize(q);
  const rawColor = color?.trim() ?? '';
  const colorCode =
    COLOR_VARIANTS.find(
      (c) => c.code.toLowerCase() === rawColor.toLowerCase() || c.label.toLowerCase() === rawColor.toLowerCase(),
    )?.code ?? rawColor.toUpperCase();
  const filtered = list.filter((p) => {
    const okCat = !cat || p.category === cat;
    const okBranch = !branch || p.branch === branch;
    const okColor = !colorCode || p.variants.some((v) => v.toUpperCase().endsWith(`-${colorCode}`));
    const okQ = !n || matchesQuery(p, n);
    // Todas las condiciones seleccionadas se combinan en la misma consulta (AND).
    return okCat && okBranch && okColor && okQ;
  });
  const sorted = [...filtered];
  switch (order) {
    case 'precio-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'precio-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'nombre':
      sorted.sort((a, b) => a.name.localeCompare(b.name, 'es'));
      break;
    default:
      break;
  }
  return sorted;
}
