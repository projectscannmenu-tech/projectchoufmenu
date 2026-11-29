import { useCallback, useEffect, useRef, useState } from 'react';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';

function idOf(record) {
  if (typeof record === 'string') return record;
  return record?.id ?? record?._id ?? '';
}

export default function useManagerEstablishments() {
  const [establishments, setEstablishments] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const sequence = useRef(0);

  const loadEstablishments = useCallback(async () => {
    const requestId = sequence.current + 1;
    sequence.current = requestId;
    setIsLoading(true);
    setError('');
    try {
      const { data } = await apiRequest('/establishments', { token: getAccessToken() });
      if (!Array.isArray(data)) throw new Error('La réponse des établissements est invalide.');
      if (sequence.current !== requestId) return [];
      const normalized = data.map((record) => ({ ...record, id: idOf(record) }));
      setEstablishments(normalized);
      setSelectedId((current) => (
        normalized.some((record) => record.id === current)
          ? current
          : normalized[0]?.id ?? ''
      ));
      return normalized;
    } catch (requestError) {
      if (sequence.current === requestId) {
        setError(requestError.message || 'Impossible de charger vos établissements.');
      }
      return [];
    } finally {
      if (sequence.current === requestId) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEstablishments();
  }, [loadEstablishments]);

  return {
    establishments,
    selectedId,
    setSelectedId,
    selectedEstablishment: establishments.find((record) => record.id === selectedId) ?? null,
    isLoading,
    error,
    loadEstablishments,
  };
}
