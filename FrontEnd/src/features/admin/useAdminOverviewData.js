import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';

export default function useAdminOverviewData() {
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);

  const refresh = useCallback(() => {
    setRefreshVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError('');
    apiRequest('/admin/dashboard', { token: getAccessToken() })
      .then(({ data }) => {
        if (!data || typeof data !== 'object' || !data.counts) {
          throw new Error('La réponse du tableau de bord Admin est invalide.');
        }
        if (active) setOverview(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Impossible de charger le tableau de bord Admin.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshVersion]);

  return { overview, isLoading, error, refresh };
}
