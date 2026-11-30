import { useState } from 'react';
import {
  Check, Edit3, ImagePlus, MapPin,Trash2, Phone, Plus, Store, UtensilsCrossed, X,
} from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Field from '../../components/ui/Field.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { getAccessToken } from '../auth/authStorage.js';
import { establishmentsService } from '../../services/establishmentsService.js';
import { useManagerEstablishments } from './ManagerEstablishmentContext.jsx';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 Mo
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const emptyForm = {
  name: '', type: '', description: '', address: '', phone: '', email: '',
  logoUrl: '', photoUrl: '',
};

const getId = (item) => item._id || item.id;

function buildPayload(form) {
  return {
    name: form.name.trim(),
    type: form.type.trim(),
    address: form.address.trim(),
    description: form.description.trim(),
    phone: form.phone.trim(),
    email: form.email.trim() || null,
    logoUrl: form.logoUrl || null,
    photoUrl: form.photoUrl || null,
  };
}

/* ---------- Composant d'upload d'image ---------- */
export  function ImageUploader({ label, hint, value, onChange, token, round = false, onBusyChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = ''; // permet de re-choisir le même fichier
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Formats acceptés : JPG, PNG ou WebP.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError('L’image dépasse 5 Mo.');
      return;
    }

    setError('');
    setUploading(true);
    onBusyChange?.(true);
    try {
      const res = await establishmentsService.uploadImage(file, token);
      onChange(res.data.url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      onBusyChange?.(false);
    }
  }

  return (
    <div className="grid gap-2">
      <span className="text-sm font-semibold">{label}</span>
      <div className="flex items-center gap-4">
        <div
          className={`relative grid shrink-0 place-items-center overflow-hidden border border-dashed border-outline-variant bg-surface-container-low text-on-surface-variant ${
            round ? 'h-20 w-20 rounded-2xl' : 'h-20 w-32 rounded-xl'
          }`}
        >
          {value ? (
            <img src={value} alt={label} className="h-full w-full object-cover" />
          ) : (
            <ImagePlus size={22} />
          )}
          {uploading && (
            <span className="absolute inset-0 grid place-items-center bg-white/70 text-xs font-semibold">
              Envoi…
            </span>
          )}
        </div>

        <div className="space-y-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-outline-variant bg-white px-3 py-2 text-xs font-semibold hover:bg-surface-container">
            <ImagePlus size={14} />
            {value ? 'Changer' : 'Choisir une image'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFile}
              disabled={uploading}
            />
          </label>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-error"
            >
              <X size={13} />Retirer
            </button>
          )}
          {hint && <p className="text-xs text-on-surface-variant">{hint}</p>}
        </div>
      </div>
      {error && <p role="alert" className="text-xs font-semibold text-error">{error}</p>}
    </div>
  );
}

/* ---------- Page ---------- */
export default function EstablishmentsPage() {
  const token = getAccessToken();
  const [toDelete, setToDelete] = useState(null);
const [deleting, setDeleting] = useState(false);
const [deleteError, setDeleteError] = useState('');
  const {
    establishments: items,
    loading,
    error: pageError,
    refresh,
    activeEstablishmentId,
    setActiveEstablishmentId,
  } = useManagerEstablishments();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [formError, setFormError] = useState('');

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setOpen(true);
  }

  function openEdit(item) {
    setEditing(item);
    setForm({
      name: item.name || '',
      type: item.type || '',
      description: item.description || '',
      address: item.address || '',
      phone: item.phone || '',
      email: item.email || '',
      logoUrl: item.logoUrl || '',
      photoUrl: item.photoUrl || '',
    });
    setFormError('');
    setOpen(true);
  }

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function setImage(field) {
    return (url) => setForm((current) => ({ ...current, [field]: url }));
  }

  function trackBusy(busy) {
    setUploadingCount((count) => Math.max(0, count + (busy ? 1 : -1)));
  }

  function askDelete(item) {
  setToDelete(item);
  setDeleteError('');
}

async function confirmDelete() {
  if (!toDelete) return;
  const deletedId = getId(toDelete);
  setDeleting(true);
  setDeleteError('');
  try {
    await establishmentsService.remove(deletedId, token);

    // si on supprime l'établissement actif, on bascule sur un autre
    if (deletedId === activeEstablishmentId) {
      const next = items.find((item) => getId(item) !== deletedId);
      setActiveEstablishmentId(next ? getId(next) : null);
    }

    setToDelete(null);
    await refresh();
  } catch (error) {
    setDeleteError(error.message);
  } finally {
    setDeleting(false);
  }
}
  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = buildPayload(form);
      if (editing) {
        await establishmentsService.update(getId(editing), payload, token);
      } else {
        const res = await establishmentsService.create(payload, token);
        const createdId = res.data && getId(res.data);
        // le nouvel établissement devient actif automatiquement
        if (createdId) setActiveEstablishmentId(createdId);
      }
      setOpen(false);
      await refresh(); // met à jour la liste, la sidebar et toutes les pages
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Vos établissements"
        title="Mes établissements"
        description="Gérez tous vos établissements. Ces informations sont visibles sur le menu numérique de vos clients."
        action={<Button onClick={openCreate}><Plus size={17} />Ajouter un établissement</Button>}
      />

      {loading && <p className="text-sm text-on-surface-variant">Chargement…</p>}

      {pageError && (
        <Card className="p-5">
          <p role="alert" className="text-sm font-semibold text-error">{pageError}</p>
          <Button variant="outline" className="mt-3" onClick={refresh}>Réessayer</Button>
        </Card>
      )}

      {!loading && !pageError && items.length === 0 && (
        <Card className="grid place-items-center gap-3 p-10 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-secondary-container text-secondary">
            <UtensilsCrossed size={22} />
          </span>
          <p className="font-headline text-lg font-semibold">Aucun établissement pour le moment</p>
          <p className="text-sm text-on-surface-variant">Créez votre premier établissement pour commencer.</p>
          <Button onClick={openCreate}><Plus size={16} />Créer un établissement</Button>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => {
          const id = getId(item);
          const isActive = id === activeEstablishmentId;

          return (
            <Card
              key={id}
              className={`flex flex-col gap-3 p-5 ${isActive ? 'ring-2 ring-primary/40' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {item.logoUrl ? (
                    <img
                      src={item.logoUrl}
                      alt={`Logo ${item.name}`}
                      className="h-14 w-14 shrink-0 rounded-2xl border border-outline-variant/40 object-cover"
                    />
                  ) : (
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-secondary-container text-secondary">
                      <Store size={22} />
                    </span>
                  )}
                  <div>
                    <h2 className="font-headline text-lg font-bold">{item.name}</h2>
                    <p className="text-sm text-on-surface-variant">{item.type}</p>
                  </div>
                </div>
                <button
                  onClick={() => openEdit(item)}
                  aria-label={`Modifier ${item.name}`}
                  className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container hover:text-primary"
                >
                  <Edit3 size={16} />
                </button>
                <button
    onClick={() => askDelete(item)}
    aria-label={`Supprimer ${item.name}`}
    className="rounded-lg p-2 text-on-surface-variant hover:bg-error/10 hover:text-error"
  >
    <Trash2 size={16} />
  </button>
              </div>

              {item.description && (
                <p className="text-sm leading-6 text-on-surface-variant">{item.description}</p>
              )}

              <div className="mt-auto space-y-1 text-xs text-on-surface-variant">
                <p className="flex items-center gap-2"><MapPin size={13} />{item.address}</p>
                {item.phone && <p className="flex items-center gap-2"><Phone size={13} />{item.phone}</p>}
                <p className="pt-1 font-semibold text-secondary">choufmenu.tn/{item.slug}</p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                {isActive ? (
                  <Badge tone="green">Établissement actif</Badge>
                ) : (
                  <Button variant="outline" onClick={() => setActiveEstablishmentId(id)}>
                    Choisir cet établissement
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Modifier l’établissement' : 'Créer un établissement'}
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <ImageUploader
              label="Logo"
              hint="Carré, 5 Mo max"
              value={form.logoUrl}
              onChange={setImage('logoUrl')}
              onBusyChange={trackBusy}
              token={token}
              round
            />
            <ImageUploader
              label="Photo du café"
              hint="Format paysage conseillé"
              value={form.photoUrl}
              onChange={setImage('photoUrl')}
              onBusyChange={trackBusy}
              token={token}
            />
          </div>

          <Field label="Nom de l’établissement" name="name" value={form.name} onChange={update} required />
          <Field label="Type (café, restaurant…)" name="type" value={form.type} onChange={update} required />
          <Field label="Adresse" name="address" value={form.address} onChange={update} required />
          <Field label="Description" name="description" value={form.description} onChange={update} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Téléphone" name="phone" type="tel" value={form.phone} onChange={update} />
            <Field label="E-mail" name="email" type="email" value={form.email} onChange={update} />
          </div>

          {formError && <p role="alert" className="text-sm font-semibold text-error">{formError}</p>}

          <Button type="submit" className="w-full" disabled={saving || uploadingCount > 0}>
            <Check size={16} />
            {uploadingCount > 0
              ? 'Envoi de l’image…'
              : saving
                ? 'Enregistrement…'
                : editing ? 'Enregistrer les changements' : 'Créer'}
          </Button>
        </form>
      </Modal>
    </>
  );
}