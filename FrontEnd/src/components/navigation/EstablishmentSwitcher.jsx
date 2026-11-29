import { useEffect, useRef, useState } from 'react';
import { Check, ChevronsUpDown, Store } from 'lucide-react';
import { useManagerEstablishments } from '../../features/manager/ManagerEstablishmentContext.jsx';

const getId = (item) => item._id || item.id;

function Avatar({ item }) {
  if (item?.logoUrl) {
    return <img src={item.logoUrl} alt="" className="h-10 w-10 shrink-0 rounded-xl object-cover" />;
  }
  return (
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
      <Store size={18} />
    </span>
  );
}

export default function EstablishmentSwitcher({ onSelect }) {
  const {
    establishments, activeEstablishment, activeEstablishmentId,
    setActiveEstablishmentId, loading,
  } = useManagerEstablishments();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // fermer au clic extérieur
  useEffect(() => {
    function onClick(event) {
      if (!ref.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  if (loading && !activeEstablishment) {
    return <div className="mb-5 h-16 animate-pulse rounded-2xl bg-surface-container-low" />;
  }

  if (!activeEstablishment) {
    return (
      <div className="mb-5 rounded-2xl bg-surface-container-low p-3 text-xs text-on-surface-variant">
        Aucun établissement. Créez-en un dans « Établissement ».
      </div>
    );
  }

  return (
    <div ref={ref} className="relative mb-5">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-2xl bg-surface-container-low p-3 text-left hover:bg-surface-container"
      >
        <Avatar item={activeEstablishment} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{activeEstablishment.name}</span>
          <span className="block truncate text-xs text-on-surface-variant">{activeEstablishment.type}</span>
        </span>
        {establishments.length > 1 && <ChevronsUpDown size={15} className="text-on-surface-variant" />}
      </button>

      {open && establishments.length > 1 && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-2 max-h-64 overflow-auto rounded-2xl border border-outline-variant/40 bg-white p-1.5 shadow-xl"
        >
          {establishments.map((item) => {
            const id = getId(item);
            const isActive = id === activeEstablishmentId;
            return (
              <li key={id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveEstablishmentId(id);
                    setOpen(false);
                    onSelect?.();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-surface-container"
                >
                  <Avatar item={item} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{item.name}</span>
                    <span className="block truncate text-xs text-on-surface-variant">{item.type}</span>
                  </span>
                  {isActive && <Check size={15} className="text-primary" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}