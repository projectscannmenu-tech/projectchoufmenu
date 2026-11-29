import { useEffect, useState } from 'react';
import { Check, RefreshCw, Store } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Field from '../../components/ui/Field.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';
import ManagerEstablishmentPicker from './ManagerEstablishmentPicker.jsx';
import useManagerEstablishments from './useManagerEstablishments.js';

const blankForm = {
  name: '',
  type: '',
  description: '',
  address: '',
  phone: '',
  email: '',
  latitude: '',
  longitude: '',
  logoUrl: '',
  photoUrl: '',
};

function formFromEstablishment(establishment) {
  if (!establishment) return blankForm;
  return {
    name: establishment.name || '',
    type: establishment.type || '',
    description: establishment.description || '',
    address: establishment.address || '',
    phone: establishment.phone || '',
    email: establishment.email || '',
    latitude: establishment.location?.latitude ?? '',
    longitude: establishment.location?.longitude ?? '',
    logoUrl: establishment.logoUrl || '',
    photoUrl: establishment.photoUrl || '',
  };
}

export default function ManagerRestaurantPage() {
  const {
    establishments,
    selectedId,
    setSelectedId,
    selectedEstablishment,
    isLoading,
    error: loadError,
    loadEstablishments,
  } = useManagerEstablishments();
  const [form, setForm] = useState(blankForm);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setForm(formFromEstablishment(selectedEstablishment));
    setError('');
    setSuccess('');
  }, [selectedId, selectedEstablishment]);

  function update(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError('');
    setSuccess('');
  }

  async function save(event) {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setSuccess('');

    const body = {
      name: form.name.trim(),
      type: form.type.trim(),
      address: form.address.trim(),
    };
    for (const key of ['description', 'phone', 'email', 'logoUrl', 'photoUrl']) {
      if (form[key].trim()) body[key] = form[key].trim();
    }

    const hasLatitude = form.latitude !== '';
    const hasLongitude = form.longitude !== '';
    if (hasLatitude !== hasLongitude) {
      setError('Saisissez les deux coordonnées GPS ou laissez-les vides.');
      setIsSaving(false);
      return;
    }
    if (hasLatitude && hasLongitude) {
      body.location = {
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
      };
      if (!Number.isFinite(body.location.latitude) || !Number.isFinite(body.location.longitude)) {
        setError('Les coordonnées GPS doivent être des nombres valides.');
        setIsSaving(false);
        return;
      }
    }

    try {
      if (selectedId) {
        await apiRequest(`/establishments/${selectedId}`, {
          method: 'PATCH',
          body,
          token: getAccessToken(),
        });
        setSuccess('Les informations de l’établissement ont été mises à jour.');
      } else {
        await apiRequest('/establishments', {
          method: 'POST',
          body,
          token: getAccessToken(),
        });
        setSuccess('L’établissement a été créé.');
      }
      await loadEstablishments();
    } catch (requestError) {
      setError(requestError.message || 'Impossible d’enregistrer l’établissement.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Votre établissement"
        title="Informations de l’établissement"
        description="Ces informations sont enregistrées dans votre compte et servent à publier votre menu."
        action={(
          <Button
            variant="outline"
            onClick={loadEstablishments}
            disabled={isLoading || isSaving}
          >
            <RefreshCw size={15} />
            Actualiser
          </Button>
        )}
      />

      {loadError && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{loadError}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}
      {success && <p role="status" className="mb-4 rounded-xl bg-secondary/10 px-4 py-3 text-sm text-secondary">{success}</p>}

      <div className="mb-5">
        <ManagerEstablishmentPicker
          establishments={establishments}
          selectedId={selectedId}
          onChange={setSelectedId}
          isLoading={isLoading}
        />
      </div>

      {isLoading
        ? <p role="status" className="py-8 text-center text-sm text-on-surface-variant">Chargement de vos établissements…</p>
        : (
          <div className="grid gap-5 lg:grid-cols-[1fr_0.65fr]">
            <Card className="p-5 sm:p-7">
              <form onSubmit={save} className="space-y-4">
                <Field label="Nom de l’établissement" name="name" value={form.name} onChange={update} maxLength={160} required />
                <Field label="Type (café, restaurant, salon de thé…)" name="type" value={form.type} onChange={update} maxLength={80} required />
                <Field label="Description" name="description" value={form.description} onChange={update} maxLength={2000} />
                <Field label="Adresse" name="address" value={form.address} onChange={update} maxLength={500} required />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Téléphone" name="phone" type="tel" value={form.phone} onChange={update} maxLength={40} />
                  <Field label="E-mail public" name="email" type="email" value={form.email} onChange={update} maxLength={254} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Latitude" name="latitude" type="number" step="any" min="-90" max="90" value={form.latitude} onChange={update} />
                  <Field label="Longitude" name="longitude" type="number" step="any" min="-180" max="180" value={form.longitude} onChange={update} />
                </div>
                <Field label="URL du logo" name="logoUrl" type="url" value={form.logoUrl} onChange={update} />
                <Field label="URL de la photo de couverture" name="photoUrl" type="url" value={form.photoUrl} onChange={update} />
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? <RefreshCw size={15} className="animate-spin" /> : <Check size={16} />}
                  {isSaving ? 'Enregistrement…' : selectedId ? 'Enregistrer les modifications' : 'Créer l’établissement'}
                </Button>
              </form>
            </Card>

            <Card className="h-fit p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary-container text-secondary">
                  <Store size={20} />
                </span>
                <div>
                  <h2 className="font-headline text-lg font-semibold">Aperçu</h2>
                  <p className="text-xs text-on-surface-variant">Données de l’établissement sélectionné</p>
                </div>
              </div>
              {form.photoUrl && (
                <img
                  src={form.photoUrl}
                  alt={`Photo de ${form.name}`}
                  className="mt-5 h-40 w-full rounded-xl object-cover"
                />
              )}
              {form.logoUrl && (
                <img
                  src={form.logoUrl}
                  alt={`Logo de ${form.name}`}
                  className="mt-4 h-16 w-16 rounded-xl border border-outline-variant object-cover"
                />
              )}
              <div className="mt-5 rounded-2xl bg-surface-container-low p-4">
                <p className="font-headline text-xl font-bold">{form.name || 'Nom non renseigné'}</p>
                <p className="mt-1 text-sm text-on-surface-variant">{form.type || 'Type non renseigné'}</p>
                {form.description && <p className="mt-3 text-sm leading-5 text-on-surface-variant">{form.description}</p>}
                <p className="mt-4 text-xs leading-5 text-on-surface-variant">
                  {form.address || 'Adresse non renseignée'}
                  {form.phone && <><br />{form.phone}</>}
                  {form.email && <><br />{form.email}</>}
                </p>
              </div>
            </Card>
          </div>
        )}
    </>
  );
}
