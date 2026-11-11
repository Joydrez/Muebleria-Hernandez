import { useEffect, useState } from "react";
import logo from "../assets/logo-web.jpg";

type Props = {
  /** Vista activa, para resaltar el enlace correspondiente. */
  view: "home" | "catalog" | "detail";
  /** Navega a la vista home. */
  onHome: () => void;
  /** Navega a la vista catálogo. */
  onCatalog: () => void;
};

export function Header({ view, onHome, onCatalog }: Props) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    // Cierra el menú móvil al presionar Escape.
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  const close = () => setOpen(false);
  return (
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
      <div className="nav-field">
        <input
          id="search"
          type="search"
          placeholder="Buscar producto, categoría..."
        />
        <span className="icono-lupa"></span>
      </div>
      <nav
        id="main-nav"
        className={`nav${open ? " open" : ""}`}
        aria-label="Principal"
      >
        <a
          href="#"
          className={view === "home" ? "active" : ""}
          onClick={(e) => {
            e.preventDefault();
            close();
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
            close();
            onCatalog();
          }}
        >
          Catálogo
        </a>
        <a
          href="#sucursales"
          onClick={(e) => {
            // Evita cambiar de vista: solo hace scroll hacia el ancla #sucursales.
            e.preventDefault();
            close();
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
        aria-expanded={open}
        aria-controls="main-nav"
        onClick={() => setOpen((v) => !v)}
      >
        ☰
      </button>
    </header>
  );
}
