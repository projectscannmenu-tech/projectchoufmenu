import { useCallback, useEffect, useMemo, useState } from 'react';
import { Archive, Pencil, Plus, RefreshCw, ToggleLeft, ToggleRight } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBox from '../../components/ui/SearchBox.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';

const emptyForm = {
  name: '',
  description: '',
  price: '',
  durationInMonths: '1',
  features: '',
  status: 'Active',
};

function offerId(offer) {
  return offer.id ?? offer._id;
}

function priceValue(price) {
  if (typeof price === 'string' || typeof price === 'number') return String(price);
  if (price && typeof price.$numberDecimal === 'string') return price.$numberDecimal;
  return '';
}

function formatPrice(price) {
  const value = priceValue(price);
  if (!value) return 'Non renseigné';
  const [whole, fraction] = value.split('.');
  const formattedWhole = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formattedWhole}${fraction ? `,${fraction}` : ''} TND`;
}

export default function AdminOffersPage() {
  const [offers, setOffers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [archiveOffer, setArchiveOffer] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const loadOffers = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const { data } = await apiRequest('/subscription-plans', { token: getAccessToken() });
      if (!Array.isArray(data)) throw new Error('La réponse de l’API des offres est invalide.');
      setOffers(data);
    } catch (requestError) {
      setError(requestError.message || 'Impossible de charger les offres.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOffers();
  }, [loadOffers, refreshVersion]);

  const filteredOffers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('fr');
    return offers.filter((offer) => {
      const matchesStatus = !statusFilter || offer.status === statusFilter;
      const matchesSearch = !query || [
        offer.name,
        offer.description,
        ...(Array.isArray(offer.features) ? offer.features : []),
      ].filter(Boolean).some((value) => String(value).toLocaleLowerCase('fr').includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [offers, search, statusFilter]);

  function openForm(offer = null) {
    setEditingOffer(offer);
    setForm(offer ? {
      name: offer.name ?? '',
      description: offer.description ?? '',
      price: priceValue(offer.price),
      durationInMonths: String(offer.durationInMonths),
      features: Array.isArray(offer.features) ? offer.features.join('\n') : '',
      status: offer.status ?? 'Active',
    } : emptyForm);
    setError('');
    setSuccess('');
    setIsFormOpen(true);
  }

  async function saveOffer(event) {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setSuccess('');
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: form.price.trim(),
      durationInMonths: Number(form.durationInMonths),
      features: form.features.split('\n').map((feature) => feature.trim()).filter(Boolean),
      ...(editingOffer ? { status: form.status } : {}),
    };

    try {
      const id = editingOffer ? offerId(editingOffer) : null;
      const { data } = await apiRequest(
        id ? `/subscription-plans/${id}` : '/subscription-plans',
        {
          method: id ? 'PATCH' : 'POST',
          token: getAccessToken(),
          body: payload,
        },
      );
      setOffers((current) => id
        ? current.map((offer) => (offerId(offer) === id ? data : offer))
        : [data, ...current]);
      setIsFormOpen(false);
      setSuccess(editingOffer ? 'Offre modifiée.' : 'Offre créée.');
    } catch (requestError) {
      setError(requestError.message || 'Impossible d’enregistrer cette offre.');
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleOfferStatus(offer) {
    const id = offerId(offer);
    const status = offer.status === 'Active' ? 'Inactive' : 'Active';
    setBusyId(id);
    setError('');
    setSuccess('');
    try {
      const { data } = await apiRequest(`/subscription-plans/${id}`, {
        method: 'PATCH',
        token: getAccessToken(),
        body: { status },
      });
      setOffers((current) => current.map((item) => (offerId(item) === id ? data : item)));
      setSuccess(status === 'Active' ? 'Offre réactivée.' : 'Offre désactivée.');
    } catch (requestError) {
      setError(requestError.message || 'Impossible de modifier le statut de cette offre.');
    } finally {
      setBusyId(null);
    }
  }

  async function archiveSelectedOffer() {
    const id = offerId(archiveOffer);
    setBusyId(id);
    setError('');
    setSuccess('');
    try {
      const { data } = await apiRequest(`/subscription-plans/${id}`, {
        method: 'DELETE',
        token: getAccessToken(),
      });
      setOffers((current) => current.map((offer) => (offerId(offer) === id ? data : offer)));
      setArchiveOffer(null);
      setSuccess('Offre archivée; son historique est conservé.');
    } catch (requestError) {
      setError(requestError.message || 'Impossible d’archiver cette offre.');
    } finally {
      setBusyId(null);
    }
  }

  const columns = [
    { key: 'name', label: 'Offre', render: (offer) => <span className="font-semibold">{offer.name}</span> },
    { key: 'description', label: 'Description', render: (offer) => offer.description || 'Non renseignée' },
    { key: 'price', label: 'Tarif', render: (offer) => formatPrice(offer.price) },
    { key: 'durationInMonths', label: 'Durée', render: (offer) => `${offer.durationInMonths} mois` },
    {
      key: 'features',
      label: 'Fonctionnalités',
      render: (offer) => Array.isArray(offer.features) ? offer.features.join(', ') : 'Non renseignées',
    },
    {
      key: 'status',
      label: 'Statut',
      render: (offer) => (
        <Badge tone={offer.status === 'Active' ? 'green' : 'gray'}>
          {offer.status === 'Active' ? 'Active' : 'Désactivée'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (offer) => (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => openForm(offer)}>
            <Pencil size={14} /> Modifier
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={busyId === offerId(offer)}
            onClick={() => toggleOfferStatus(offer)}
            aria-label={`${offer.status === 'Active' ? 'Désactiver' : 'Activer'} ${offer.name}`}
          >
            {offer.status === 'Active' ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
            {offer.status === 'Active' ? 'Désactiver' : 'Activer'}
          </Button>
          <Button
            size="sm"
            variant="danger"
            disabled={offer.status === 'Inactive' || busyId === offerId(offer)}
            onClick={() => setArchiveOffer(offer)}
          >
            <Archive size={14} /> Archiver
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Offres"
        description="Gérez les tarifs TND, les durées commerciales et les fonctionnalités incluses."
        action={(
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setRefreshVersion((value) => value + 1)}>
              <RefreshCw size={16} /> Actualiser
            </Button>
            <Button onClick={() => openForm()}>
              <Plus size={16} /> Ajouter une offre
            </Button>
          </div>
        )}
      />

      {error && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}
      {success && <p role="status" className="mb-4 rounded-xl bg-secondary/10 px-4 py-3 text-sm text-secondary">{success}</p>}

      <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
        <SearchBox value={search} onChange={setSearch} placeholder="Rechercher une offre…" />
        <label className="flex items-center rounded-xl border border-outline-variant/70 bg-white px-3">
          <span className="sr-only">Filtrer les offres par statut</span>
          <select
            aria-label="Filtrer les offres par statut"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="w-full bg-transparent py-2.5 text-sm outline-none"
          >
            <option value="">Tous les statuts</option>
            <option value="Active">Actives</option>
            <option value="Inactive">Désactivées</option>
          </select>
        </label>
      </div>

      {isLoading
        ? <p role="status" className="py-8 text-center text-sm text-on-surface-variant">Chargement des offres…</p>
        : <DataTable columns={columns} rows={filteredOffers} emptyMessage="Aucune offre ne correspond à ces critères." />}

      <Modal
        open={isFormOpen}
        onClose={() => !isSaving && setIsFormOpen(false)}
        title={editingOffer ? 'Modifier une offre' : 'Ajouter une offre'}
      >
        <form onSubmit={saveOffer} className="space-y-4">
          <label className="grid gap-1.5 text-sm font-medium">
            Nom
            <input
              required
              maxLength={120}
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Description
            <textarea
              maxLength={2000}
              rows={3}
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium">
              Prix (TND)
              <input
                type="number"
                required
                min="0"
                step="0.001"
                value={form.price}
                onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
                className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
              />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Durée
              <select
                value={form.durationInMonths}
                onChange={(event) => setForm((current) => ({ ...current, durationInMonths: event.target.value }))}
                className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
              >
                <option value="1">Mensuelle · 1 mois</option>
                <option value="12">Annuelle · 12 mois</option>
              </select>
            </label>
          </div>
          <label className="grid gap-1.5 text-sm font-medium">
            Fonctionnalités incluses (une par ligne)
            <textarea
              rows={4}
              value={form.features}
              onChange={(event) => setForm((current) => ({ ...current, features: event.target.value }))}
              className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
            />
          </label>
          {editingOffer && (
            <label className="grid gap-1.5 text-sm font-medium">
              Statut
              <select
                value={form.status}
                onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
                className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Désactivée</option>
              </select>
            </label>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={isSaving} onClick={() => setIsFormOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Enregistrement…' : editingOffer ? 'Enregistrer' : 'Créer l’offre'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(archiveOffer)} onClose={() => setArchiveOffer(null)} title="Archiver cette offre ?">
        {archiveOffer && (
          <div className="space-y-4">
            <p className="text-sm leading-6 text-on-surface-variant">
              « {archiveOffer.name} » ne sera plus proposée aux nouvelles souscriptions.
              Les abonnements et snapshots historiques liés à cette offre sont conservés.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" disabled={Boolean(busyId)} onClick={() => setArchiveOffer(null)}>
                Annuler
              </Button>
              <Button variant="danger" disabled={Boolean(busyId)} onClick={archiveSelectedOffer}>
                {busyId ? 'Archivage…' : 'Confirmer l’archivage'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
