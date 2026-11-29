import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Tag, UtensilsCrossed } from 'lucide-react';
import useDebouncedValue from '../../hooks/useDebouncedValue.js';
import { searchService } from '../../services/searchService.js';
import { getAccessToken } from '../../features/auth/authStorage.js';
import { useManagerEstablishments } from '../../features/manager/ManagerEstablishmentContext.jsx';

// ⚠️ adapte à tes routes réelles
const ROUTES = { categories: '/gerant/categories', products: '/gerant/products' };

function Highlight({ text, query }) {
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index === -1) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded bg-primary/15 px-0.5 text-inherit">
        {text.slice(index, index + query.length)}
      </mark>
      {text.slice(index + query.length)}
    </>
  );
}

export default function GlobalSearch() {
  const navigate = useNavigate();
  const { activeEstablishmentId } = useManagerEstablishments();
  const inputRef = useRef(null);
  const boxRef = useRef(null);
  const requestId = useRef(0);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState({ categories: [], products: [] });
  const [active, setActive] = useState(0);

  const debounced = useDebouncedValue(query.trim(), 300);

  // Recherche déclenchée par la valeur "débouncée"
  useEffect(() => {
    if (!activeEstablishmentId || debounced.length < 2) {
      setResults({ categories: [], products: [] });
      setLoading(false);
      return;
    }
    const current = ++requestId.current;
    setLoading(true);
    setError('');
    searchService.search(activeEstablishmentId, debounced, getAccessToken())
      .then((res) => {
        if (current !== requestId.current) return; // réponse périmée : on l'ignore
        setResults(res.data);
        setActive(0);
      })
      .catch((err) => { if (current === requestId.current) setError(err.message); })
      .finally(() => { if (current === requestId.current) setLoading(false); });
  }, [debounced, activeEstablishmentId]);

  // Liste à plat pour la navigation clavier
  const flat = useMemo(() => [
    ...results.categories.map((item) => ({ ...item, kind: 'categories' })),
    ...results.products.map((item) => ({ ...item, kind: 'products' })),
  ], [results]);

  // Raccourci Ctrl/⌘ + K
  useEffect(() => {
    function onKey(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Fermer au clic extérieur
  useEffect(() => {
    function onClick(event) {
      if (!boxRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  function choose(item) {
    setOpen(false);
    setQuery('');
    navigate(`${ROUTES[item.kind]}?q=${encodeURIComponent(item.name)}`);
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') { setOpen(false); inputRef.current?.blur(); }
    if (!flat.length) return;
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive((i) => (i + 1) % flat.length); }
    if (event.key === 'ArrowUp') { event.preventDefault(); setActive((i) => (i - 1 + flat.length) % flat.length); }
    if (event.key === 'Enter') { event.preventDefault(); choose(flat[active]); }
  }

  const showPanel = open && query.trim().length >= 2;
  const empty = !loading && !error && flat.length === 0;

  return (
    <div ref={boxRef} className="relative w-full">
      <div className="flex items-center gap-2 rounded-2xl bg-surface-container-low px-4 py-3">
        <Search size={16} className="text-on-surface-variant" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Rechercher…"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls="global-search-results"
          className="w-full bg-transparent text-sm outline-none"
        />
        <kbd className="hidden rounded bg-white px-1.5 py-0.5 text-[10px] text-on-surface-variant sm:block">Ctrl K</kbd>
      </div>

      {showPanel && (
        <div
          id="global-search-results"
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-2 max-h-96 overflow-auto rounded-2xl border border-outline-variant/40 bg-white p-2 shadow-xl"
        >
          {loading && <p className="px-3 py-2 text-xs text-on-surface-variant">Recherche…</p>}
          {error && <p className="px-3 py-2 text-xs font-semibold text-error">{error}</p>}
          {empty && <p className="px-3 py-4 text-center text-sm text-on-surface-variant">Aucun résultat pour « {query.trim()} »</p>}

          {['categories', 'products'].map((kind) => {
            const group = flat.filter((item) => item.kind === kind);
            if (!group.length) return null;
            return (
              <div key={kind} className="mb-1">
                <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                  {kind === 'categories' ? 'Catégories' : 'Produits'}
                </p>
                {group.map((item) => {
                  const isActive = flat[active]?.kind === item.kind && flat[active]?.id === item.id;
                  return (
                    <button
                      key={`${kind}-${item.id}`}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActive(flat.findIndex((f) => f.kind === item.kind && f.id === item.id))}
                      onClick={() => choose(item)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left ${isActive ? 'bg-surface-container' : ''}`}
                    >
                      {kind === 'products' && item.imageUrl ? (
                        <img src={item.imageUrl} alt="" className="h-9 w-9 rounded-lg object-cover" />
                      ) : (
                        <span className="grid h-9 w-9 place-items-center rounded-lg bg-secondary-container text-secondary">
                          {kind === 'categories' ? <Tag size={15} /> : <UtensilsCrossed size={15} />}
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold"><Highlight text={item.name} query={debounced} /></span>
                        {kind === 'products' && (
                          <span className="text-xs text-on-surface-variant">
                            {item.categoryName} · {item.price} DT{!item.isAvailable && ' · Indisponible'}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}