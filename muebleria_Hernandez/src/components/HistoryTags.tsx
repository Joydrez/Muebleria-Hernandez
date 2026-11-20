type Props = {
  items: string[];
  onSelect: (q: string) => void;
  onRemove: (q: string) => void;
};

/** Etiquetas (tags) del historial de búsquedas. Máximo 4, distribuidas en 2 líneas. */
export function HistoryTags({ items, onSelect, onRemove }: Props) {
  const tags = items.slice(0, 4);
  if (tags.length === 0) return null;
  return (
    <div className="history-tags" aria-label="Historial de búsquedas">
      {tags.map((t) => (
        <span className="history-tag" key={t}>
          <button type="button" className="history-tag-value" onClick={() => onSelect(t)}>
            {t}
          </button>
          <button
            type="button"
            className="history-tag-remove"
            aria-label={`Eliminar búsqueda: ${t}`}
            onClick={() => onRemove(t)}
          >
            ×
          </button>
        </span>
      ))}
    </div>
  );
}
