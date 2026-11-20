import { useEffect, useState } from "react";
import logo from "../assets/logo-web.jpg";
import { SearchDialog, type DialogFilters } from "./SearchDialog";

type Props = {
  /** Vista activa, para resaltar el enlace correspondiente. */
  view: "home" | "catalog" | "detail";
  /** Navega a la vista home. */
  onHome: () => void;
  /** Navega a la vista catálogo. */
  onCatalog: (cat?: string) => void;
  /** Inicia la búsqueda: redirige al catálogo con el criterio y filtros. */
  onSearch: (q: string, filters: DialogFilters) => void;
  /** Abre el detalle del producto indicado. */
  onDetail: (id: string) => void;
};

export function Header({ view, onHome, onCatalog, onSearch, onDetail }: Props) {
  const [navOpen, setNavOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    // Cierra el menú móvil al presionar Escape.
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNavOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [navOpen]);

  const closeNav = () => setNavOpen(false);

  return (
    <>
      <header className="header">
        <button
          type="button"
          className="logo-btn"
          onClick={onHome}
          aria-label="Ir al inicio"
        >
          <img
            src={logo}
            alt="Bodega de Muebles Hernández"
            className="logo-img"
          />
        </button>
        <div className="nav-field" onClick={() => setDialogOpen(true)}>
          <input
            id="search-header"
            type="search"
            placeholder="Buscar producto"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              // Cualquier modificación del campo abre el diálogo de búsqueda.
              setDialogOpen(true);
            }}
          />
          <span className="icono-lupa"></span>
        </div>
        <nav
          id="main-nav"
          className={`nav${navOpen ? " open" : ""}`}
          aria-label="Principal"
        >
          <a
            href="#"
            className={view === "home" ? "active" : ""}
            onClick={(e) => {
              e.preventDefault();
              closeNav();
              onHome();
            }}
          >
            Inicio
          </a>
          <a
            href="#/catalogo"
            className={view === "catalog" ? "active" : ""}
            onClick={(e) => {
              e.preventDefault();
              closeNav();
              onCatalog();
            }}
          >
            Catálogo
          </a>
          <a
            href="#/sucursales"
            className={view === "home" ? "active" : ""}
            onClick={(e) => {
              // Evita cambiar de vista: solo hace scroll hacia el ancla #sucursales.
              e.preventDefault();
              onHome();
              setTimeout(
                () =>
                  document
                    .getElementById("sucursales")
                    ?.scrollIntoView({ behavior: "smooth" }),
                50,
              );
            }}
          >
            Sucursales
          </a>
        </nav>
        <button
          type="button"
          className="burger"
          aria-label="Abrir menú"
          aria-expanded={navOpen}
          aria-controls="main-nav"
          onClick={() => setNavOpen((v) => !v)}
        >
          ☰
        </button>
      </header>
      <SearchDialog
        open={dialogOpen}
        q={q}
        onQChange={setQ}
        onClose={() => setDialogOpen(false)}
        onSearch={onSearch}
        onSelectProduct={onDetail}
      />
    </>
  );
}
