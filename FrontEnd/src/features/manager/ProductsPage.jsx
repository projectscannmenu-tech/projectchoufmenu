import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Edit3, ImagePlus, Plus, Trash2 } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Field from '../../components/ui/Field.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBox from '../../components/ui/SearchBox.jsx';
import { getAccessToken } from '../auth/authStorage.js';
import { productsService } from '../../services/productsService.js';
import { categoriesService } from '../../services/categoriesService.js';
import { formatPrice } from '../../data/mockData.js';
import { useManagerEstablishments } from './ManagerEstablishmentContext.jsx';
import { ImageUploader } from './EstablishmentsPage.jsx';

const emptyForm = { name: '', description: '', price: '', categoryId: '', imageUrl: '' };
const getId = (item) => item._id || item.id;

// Decimal128 arrive en JSON sous la forme { $numberDecimal: "12.5" }
function toNumber(value) {
  if (value && typeof value === 'object' && '$numberDecimal' in value) {
    return Number(value.$numberDecimal);
  }
  return Number(value);
}

// Avec populate, categoryId est un objet { _id, name } ; sinon c'est une string
function categoryIdOf(product) {
  const category = product.categoryId;
  return category && typeof category === 'object' ? getId(category) : category;
}
function categoryNameOf(product) {
  const category = product.categoryId;
  return category && typeof category === 'object' ? category.name : '';
}

function RowActions({ onEdit, onDelete }) {
  return (
    <div className="flex justify-end gap-1">
      <button onClick={onEdit} aria-label="Modifier" className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container hover:text-primary">
        <Edit3 size={15} />
      </button>
      <button onClick={onDelete} aria-label="Supprimer" className="rounded-lg p-2 text-on-surface-variant hover:bg-red-50 hover:text-error">
        <Trash2 size={15} />
      </button>
    </div>
  );
}

export default function ProductsPage() {
  const token = getAccessToken();
  const { activeEstablishmentId, activeEstablishment } = useManagerEstablishments();

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [search, setSearch] = useState('');

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    if (!activeEstablishmentId) {
      setItems([]);
      setCategories([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setPageError('');
    try {
      // produits + catégories en parallèle
      const [productsRes, categoriesRes] = await Promise.all([
        productsService.list(activeEstablishmentId, token),
        categoriesService.list(activeEstablishmentId, token),
      ]);
      setItems(productsRes.data ?? []);
      setCategories(categoriesRes.data ?? []);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  }, [activeEstablishmentId, token]);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(
    () => items.filter((item) => `${item.name} ${categoryNameOf(item)}`
      .toLowerCase().includes(search.toLowerCase())),
    [items, search],
  );

  function openCreate() {
    setEditing(null);
    setForm({ ...emptyForm, categoryId: categories[0] ? getId(categories[0]) : '' });
    setFormError('');
    setOpen(true);
  }

  function openEdit(item) {
    setEditing(item);
    setForm({
      name: item.name || '',
      description: item.description || '',
      price: String(toNumber(item.price)),
      categoryId: categoryIdOf(item) || '',
      imageUrl: item.imageUrl?.[0] || '',
    });
    setFormError('');
    setOpen(true);
  }

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function trackBusy(busy) {
    setUploadingCount((count) => Math.max(0, count + (busy ? 1 : -1)));
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.categoryId) {
      setFormError('Choisissez une catégorie.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        categoryId: form.categoryId,
        name: form.name.trim(),
        description: form.description.trim(),
price: String(form.price).trim().replace(',', '.'),        imageUrl: form.imageUrl ? [form.imageUrl] : [],
      };
      if (editing) {
        await productsService.update(activeEstablishmentId, getId(editing), payload, token);
      } else {
        await productsService.create(activeEstablishmentId, payload, token);
      }
      setOpen(false);
      await load();
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(item) {
    try {
      await productsService.setAvailability(activeEstablishmentId, getId(item), !item.isAvailable, token);
      await load();
    } catch (error) {
      setPageError(error.message);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Supprimer le produit « ${item.name} » ?`)) return;
    try {
      await productsService.remove(activeEstablishmentId, getId(item), token);
      await load();
    } catch (error) {
      setPageError(error.message);
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Produit',
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.imageUrl?.[0] ? (
            <img src={row.imageUrl[0]} alt="" className="h-10 w-10 rounded-lg object-cover" />
          ) : (
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-surface-container text-on-surface-variant">
              <ImagePlus size={16} />
            </span>
          )}
          <span>
            <span className="block font-semibold">{row.name}</span>
            <span className="text-xs text-on-surface-variant">{categoryNameOf(row)}</span>
          </span>
        </div>
      ),
    },
    { key: 'price', label: 'Prix', render: (row) => <span className="font-semibold">{formatPrice(toNumber(row.price))}</span> },
    {
      key: 'isAvailable',
      label: 'Disponibilité',
      render: (row) => (
        <button onClick={() => toggleAvailability(row)}>
          <Badge tone={row.isAvailable ? 'green' : 'gray'}>
            {row.isAvailable ? 'Disponible' : 'Indisponible'}
          </Badge>
        </button>
      ),
    },
    { key: 'actions', label: '', render: (row) => <RowActions onEdit={() => openEdit(row)} onDelete={() => remove(row)} /> },
  ];

  if (!activeEstablishmentId) {
    return (
      <>
        <PageHeader eyebrow="Votre carte" title="Produits" description="Présentez vos plats avec de belles photos, des descriptions et les bons prix." />
        <Card className="p-8 text-center text-sm text-on-surface-variant">
          Créez ou choisissez d’abord un établissement dans l’onglet « Établissement ».
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={`Votre carte · ${activeEstablishment?.name || ''}`}
        title="Produits"
        description="Présentez vos plats avec de belles photos, des descriptions et les bons prix."
        action={<Button onClick={openCreate} disabled={!loading && categories.length === 0}><Plus size={17} />Ajouter un produit</Button>}
      />

      {!loading && categories.length === 0 && !pageError && (
        <Card className="mb-4 p-4 text-sm text-on-surface-variant">
          Créez d’abord au moins une catégorie (onglet « Catégories ») avant d’ajouter un produit.
        </Card>
      )}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-on-surface-variant">
          {filtered.length} élément{filtered.length === 1 ? '' : 's'}
        </p>
        <div className="w-full sm:max-w-xs">
          <SearchBox value={search} onChange={setSearch} placeholder="Rechercher des produits…" />
        </div>
      </div>

      {pageError && (
        <Card className="mb-4 p-4">
          <p role="alert" className="text-sm font-semibold text-error">{pageError}</p>
          <Button variant="outline" className="mt-3" onClick={load}>Réessayer</Button>
        </Card>
      )}

      {loading
        ? <p className="text-sm text-on-surface-variant">Chargement…</p>
        : <DataTable columns={columns} rows={filtered} emptyMessage="Aucun produit trouvé" />}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Modifier un produit' : 'Ajouter un produit'}>
        <form onSubmit={submit} className="space-y-4">
          <ImageUploader
            label="Photo du produit"
            hint="JPG, PNG ou WebP, 5 Mo max"
            value={form.imageUrl}
            onChange={(url) => setForm((current) => ({ ...current, imageUrl: url }))}
            onBusyChange={trackBusy}
            token={token}
          />
          <Field label="Nom" name="name" value={form.name} onChange={update} required />
          <Field label="Description" name="description" value={form.description} onChange={update} />

          <label className="grid gap-2 text-sm font-semibold">
            Catégorie
            <select
              name="categoryId"
              value={form.categoryId}
              onChange={update}
              required
              className="rounded-xl border border-outline-variant bg-white px-4 py-3 font-normal"
            >
              <option value="" disabled>Choisir une catégorie</option>
              {categories.map((category) => (
                <option key={getId(category)} value={getId(category)}>{category.name}</option>
              ))}
            </select>
          </label>

          <Field label="Prix (DT)" name="price" type="number" min="0" step="0.1" value={form.price} onChange={update} required />

          {formError && <p role="alert" className="text-sm font-semibold text-error">{formError}</p>}

          <Button type="submit" className="w-full" disabled={saving || uploadingCount > 0}>
            <Check size={16} />
            {uploadingCount > 0 ? 'Envoi de l’image…' : saving ? 'Enregistrement…' : editing ? 'Enregistrer les changements' : 'Ajouter'}
          </Button>
        </form>
      </Modal>
    </>
  );
}