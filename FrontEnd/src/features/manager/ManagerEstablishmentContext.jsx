import {
  createContext, useCallback, useContext, useEffect, useMemo, useState,
} from 'react';
import { getAccessToken } from '../auth/authStorage.js';
import { establishmentsService } from '../../services/establishmentsService.js';

const ManagerEstablishmentContext = createContext(null);
const ACTIVE_KEY = 'choufmenu-active-establishment';

function getId(item) {
  return item?._id || item?.id;
}

export function ManagerEstablishmentProvider({ children }) {
  const [establishments, setEstablishments] = useState([]);
  const [activeEstablishmentId, setActiveId] = useState(
    () => window.localStorage.getItem(ACTIVE_KEY) || '',
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await establishmentsService.getMyEstablishments(token);
      const list = res.data ?? [];
      setEstablishments(list);
      // si l'établissement actif n'existe plus, on prend le premier
      setActiveId((current) => (
        list.some((item) => getId(item) === current) ? current : getId(list[0]) || ''
      ));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const setActiveEstablishmentId = useCallback((id) => {
    setActiveId(id);
    window.localStorage.setItem(ACTIVE_KEY, id);
  }, []);

  const value = useMemo(() => ({
    establishments,
    activeEstablishmentId,
    activeEstablishment: establishments.find((item) => getId(item) === activeEstablishmentId) || null,
    setActiveEstablishmentId,
    refresh,
    loading,
    error,
  }), [establishments, activeEstablishmentId, setActiveEstablishmentId, refresh, loading, error]);

  return (
    <ManagerEstablishmentContext.Provider value={value}>
      {children}
    </ManagerEstablishmentContext.Provider>
  );
}

export function useManagerEstablishments() {
  const context = useContext(ManagerEstablishmentContext);
  if (!context) {
    throw new Error('useManagerEstablishments must be used inside ManagerEstablishmentProvider');
  }
  return context;
}