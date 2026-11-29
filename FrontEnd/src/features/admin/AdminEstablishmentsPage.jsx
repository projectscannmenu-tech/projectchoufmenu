import { useEffect, useRef, useState } from 'react';
import { Eye, Image as ImageIcon } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBox from '../../components/ui/SearchBox.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';
import AdminApiUnavailable from './AdminApiUnavailable.jsx';

function formatDate(value) {
  if (!value) return 'Non renseignée';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Non renseignée'
    : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(date);
}

function managerName(manager) {
  if (!manager || typeof manager !== 'object') return 'Gérant non fourni par l’API';
  return manager.fullName || manager.email || 'Gérant non fourni par l’API';
}

function managerTone(status) {
  if (status === 'Active') return 'green';
  if (status === 'Pending') return 'yellow';
  if (status === 'Suspended' || status === 'Disabled') return 'gray';
  return 'gray';
}

function establishmentId(establishment) {
  return establishment.id ?? establishment._id ?? establishment.slug;
}

function EstablishmentImage({ photoUrl, logoUrl, alt, className }) {
  const sources = [...new Set([photoUrl, logoUrl].filter(Boolean))];
  const sourceKey = sources.join('|');
  const [imageState, setImageState] = useState({ sourceKey, failed: [] });
  const failedSources = imageState.sourceKey === sourceKey ? imageState.failed : [];
  const source = sources.find((url) => !failedSources.includes(url));

  if (!source) {
    return (
      <div
        role="img"
        aria-label={`Aucune image disponible pour ${alt}`}
        className={`grid place-items-center bg-surface-container-low text-on-surface-variant ${className}`}
      >
        <ImageIcon size={22} aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={source}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setImageState((current) => ({
        sourceKey,
        failed: [
          ...(current.sourceKey === sourceKey ? current.failed : []),
          source,
        ],
      }))}
    />
  );
}

export default function AdminEstablishmentsPage() {
  const [establishments, setEstablishments] = useState([]);
  const [availableTypes, setAvailableTypes] = useState([]);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [error, setError] = useState('');
  const [selectedEstablishment, setSelectedEstablishment] = useState(null);
  const requestSequence = useRef(0);

  useEffect(() => {
    const sequence = requestSequence.current + 1;
    requestSequence.current = sequence;
    let active = true;

    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError('');
      setUnavailable(false);

      const query = new URLSearchParams();
      if (search.trim()) query.set('search', search.trim());
      if (type) query.set('type', type);
      const queryString = query.toString();

      try {
        const { data } = await apiRequest(
          `/admin/establishments${queryString ? `?${queryString}` : ''}`,
          { token: getAccessToken() },
        );
        if (!Array.isArray(data)) {
          throw new Error('La réponse de l’API des établissements est invalide.');
        }

        if (active && requestSequence.current === sequence) {
          const normalized = data.map((item) => ({
            ...item,
            id: establishmentId(item),
          }));
          setEstablishments(normalized);
          setAvailableTypes((current) => [...new Set([
            ...current,
            ...normalized.map((item) => item.type).filter(Boolean),
          ])].sort((left, right) => left.localeCompare(right, 'fr')));
        }
      } catch (requestError) {
        if (!active || requestSequence.current !== sequence) return;
        if (requestError.status === 501) {
          setUnavailable(true);
        } else {
          setError(requestError.message || 'Impossible de charger les établissements.');
        }
      } finally {
        if (active && requestSequence.current === sequence) setIsLoading(false);
      }
    }, search.trim() ? 250 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, type]);

  const columns = [
    {
      key: 'name',
      label: 'Établissement',
      render: (establishment) => (
        <div className="flex min-w-48 items-center gap-3">
          <EstablishmentImage
            key={`${establishment.id}-${establishment.photoUrl || ''}-${establishment.logoUrl || ''}`}
            photoUrl={establishment.logoUrl}
            logoUrl={establishment.photoUrl}
            alt={`Logo ou photo de ${establishment.name || 'l’établissement'}`}
            className="h-12 w-12 shrink-0 rounded-xl object-cover"
          />
          <div className="min-w-0">
            <p className="font-semibold">{establishment.name || 'Nom non fourni'}</p>
            {establishment.description && (
              <p className="mt-1 max-w-xs truncate text-xs text-on-surface-variant">
                {establishment.description}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (establishment) => (
        <Badge tone="orange">{establishment.type || 'Non renseigné'}</Badge>
      ),
    },
    {
      key: 'address',
      label: 'Adresse',
      render: (establishment) => establishment.address || 'Non renseignée',
    },
    {
      key: 'contact',
      label: 'Contact',
      render: (establishment) => (
        <div className="min-w-36">
          <p>{establishment.phone || 'Téléphone non renseigné'}</p>
          {establishment.email && (
            <p className="mt-1 break-all text-xs text-on-surface-variant">
              {establishment.email}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'manager',
      label: 'Gérant',
      render: (establishment) => {
        const manager = establishment.managerId;
        return (
          <div className="min-w-36">
            <p className="font-medium">{managerName(manager)}</p>
            {manager?.email && (
              <p className="mt-1 break-all text-xs text-on-surface-variant">{manager.email}</p>
            )}
            {manager?.status && (
              <Badge tone={managerTone(manager.status)} className="mt-2">
                {manager.status}
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      label: 'Détails',
      render: (establishment) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => setSelectedEstablishment(establishment)}
          aria-label={`Voir les détails de ${establishment.name || 'l’établissement'}`}
        >
          <Eye size={15} />
          Consulter
        </Button>
      ),
    },
  ];

  const types = [...new Set([...availableTypes, ...(type ? [type] : [])])];

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Établissements"
        description="Consultez les établissements de la plateforme et leur gérant propriétaire."
      />

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">
          {error}
        </p>
      )}

      {unavailable && (
        <AdminApiUnavailable
          title="La liste globale des établissements est temporairement indisponible"
          description="L’API Admin des établissements répond actuellement 501. La liste n’est pas remplacée par des données fictives."
          endpoints={['GET /api/v1/admin/establishments']}
        />
      )}

      {!unavailable && (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
            <SearchBox
              value={search}
              onChange={setSearch}
              placeholder="Rechercher par nom, adresse ou contact…"
            />
            <label className="flex items-center rounded-xl border border-outline-variant/70 bg-white px-3 focus-within:border-primary">
              <span className="sr-only">Filtrer par type d’établissement</span>
              <select
                value={type}
                onChange={(event) => setType(event.target.value)}
                className="w-full bg-transparent py-2.5 text-sm text-on-surface outline-none"
                aria-label="Filtrer par type d’établissement"
              >
                <option value="">Tous les types</option>
                {types.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>

          <div className="mb-3 flex items-center justify-between gap-3 text-sm text-on-surface-variant">
            <p>
              {isLoading
                ? 'Chargement des établissements…'
                : `${establishments.length} résultat${establishments.length === 1 ? '' : 's'}`}
            </p>
            {isLoading && <span role="status" className="sr-only">Chargement…</span>}
          </div>

          {isLoading
            ? <p role="status" className="py-8 text-center text-sm text-on-surface-variant">Chargement des établissements…</p>
            : !error && (
              <DataTable
                columns={columns}
                rows={establishments}
                emptyMessage="Aucun établissement ne correspond à ces critères."
              />
            )}
        </>
      )}

      <Modal
        open={Boolean(selectedEstablishment)}
        onClose={() => setSelectedEstablishment(null)}
        title="Détails de l’établissement"
      >
        {selectedEstablishment && (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-low">
              <EstablishmentImage
                key={`${establishmentId(selectedEstablishment)}-${selectedEstablishment.photoUrl || ''}-${selectedEstablishment.logoUrl || ''}`}
                photoUrl={selectedEstablishment.photoUrl}
                logoUrl={selectedEstablishment.logoUrl}
                alt={`Photo de ${selectedEstablishment.name || 'l’établissement'}`}
                className="h-44 w-full object-cover"
              />
              {selectedEstablishment.photoUrl && selectedEstablishment.logoUrl && (
                <EstablishmentImage
                  key={`${establishmentId(selectedEstablishment)}-logo-${selectedEstablishment.logoUrl}`}
                  photoUrl={selectedEstablishment.logoUrl}
                  alt={`Logo de ${selectedEstablishment.name || 'l’établissement'}`}
                  className="absolute bottom-3 left-3 h-16 w-16 rounded-xl border-2 border-white bg-white object-cover shadow-md"
                />
              )}
            </div>
            <div>
              <h3 className="font-headline text-lg font-semibold">
                {selectedEstablishment.name || 'Nom non fourni'}
              </h3>
              <p className="mt-1 text-sm text-on-surface-variant">
                {selectedEstablishment.type || 'Type non renseigné'}
              </p>
            </div>

            {selectedEstablishment.description && (
              <p className="text-sm leading-6 text-on-surface-variant">
                {selectedEstablishment.description}
              </p>
            )}

            <dl className="grid gap-3 border-t border-outline-variant/50 pt-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-on-surface-variant">Adresse</dt>
                <dd className="mt-1 font-medium">{selectedEstablishment.address || 'Non renseignée'}</dd>
              </div>
              <div>
                <dt className="text-xs text-on-surface-variant">Téléphone</dt>
                <dd className="mt-1 font-medium">{selectedEstablishment.phone || 'Non renseigné'}</dd>
              </div>
              <div>
                <dt className="text-xs text-on-surface-variant">E-mail</dt>
                <dd className="mt-1 break-all font-medium">{selectedEstablishment.email || 'Non renseigné'}</dd>
              </div>
              <div>
                <dt className="text-xs text-on-surface-variant">Gérant</dt>
                <dd className="mt-1 font-medium">{managerName(selectedEstablishment.managerId)}</dd>
                {selectedEstablishment.managerId?.email && (
                  <dd className="mt-1 break-all text-sm text-on-surface-variant">
                    {selectedEstablishment.managerId.email}
                  </dd>
                )}
              </div>
              <div>
                <dt className="text-xs text-on-surface-variant">URL du menu</dt>
                <dd className="mt-1 break-all font-medium">
                  {selectedEstablishment.slug || 'Non renseignée'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-on-surface-variant">Créé le</dt>
                <dd className="mt-1 font-medium">{formatDate(selectedEstablishment.createdAt)}</dd>
              </div>
              {selectedEstablishment.location && (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-on-surface-variant">Coordonnées</dt>
                  <dd className="mt-1 font-medium">
                    {selectedEstablishment.location.latitude}, {selectedEstablishment.location.longitude}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </Modal>
    </>
  );
}
