import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Edit3, Plus, RefreshCw, Trash2 } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Field from '../../components/ui/Field.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBox from '../../components/ui/SearchBox.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';
import ManagerEstablishmentPicker from './ManagerEstablishmentPicker.jsx';
import useManagerEstablishments from './useManagerEstablishments.js';

function idOf(record) {
  if (typeof record === 'string') return record;
  return record?.id ?? record?._id ?? '';
}

function priceText(value) {
  const amount = typeof value === 'string' ? value : value?.$numberDecimal || '';
  return amount ? `${amount.replace('.', ',')} TND` : '—';
}

const emptyCategoryForm = { name: '', description: '', displayOrder: '0' };
const emptyProductForm = {
  categoryId: '',
  name: '',
  description: '',
  price: '',
  imageUrl: '',
  isAvailable: true,
};

export default function ManagerCatalogPage({ resource }) {
  const isProducts = resource === 'products';
  const {
    establishments,
    selectedId,
    setSelectedId,
    isLoading: isLoadingEstablishments,
    error: establishmentError,
  } = useManagerEstablishments();
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(isProducts ? emptyProductForm : emptyCategoryForm);
  const loadSequence = useRef(0);

  const loadData = useCallback(async () => {
    const requestId = ++loadSequence.current;
    if (!selectedId) {
      setItems([]);
      setCategories([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const token = getAccessToken();
      const categoryResponse = await apiRequest(
        `/establishments/${selectedId}/categories`,
        { token },
      );
      if (!Array.isArray(categoryResponse.data)) throw new Error('La réponse des catégories est invalide.');
      if (requestId !== loadSequence.current) return;
      const normalizedCategories = categoryResponse.data.map((item) => ({
        ...item,
        id: idOf(item),
      }));
      setCategories(normalizedCategories);

      if (isProducts) {
        const { data } = await apiRequest(
          `/establishments/${selectedId}/products`,
          { token },
        );
        if (!Array.isArray(data)) throw new Error('La réponse des produits est invalide.');
        if (requestId !== loadSequence.current) return;
        setItems(data.map((item) => ({
          ...item,
          id: idOf(item),
          categoryId: idOf(item.categoryId),
        })));
      } else {
        setItems(normalizedCategories);
      }
    } catch (requestError) {
      if (requestId !== loadSequence.current) return;
      setError(requestError.message || 'Impossible de charger la carte.');
      setItems([]);
      setCategories([]);
    } finally {
      if (requestId === loadSequence.current) setIsLoading(false);
    }
  }, [isProducts, selectedId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredItems = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase('fr');
    if (!needle) return items;
    return items.filter((item) => {
      const categoryName = categories.find((category) => category.id === item.categoryId)?.name || '';
      return `${item.name || ''} ${item.description || ''} ${categoryName}`
        .toLocaleLowerCase('fr')
        .includes(needle);
    });
  }, [categories, items, search]);

  function openCreateForm() {
    setEditingItem(null);
    setForm(isProducts
      ? { ...emptyProductForm, categoryId: categories[0]?.id || '' }
      : emptyCategoryForm);
    setError('');
    setSuccess('');
    setIsFormOpen(true);
  }

  function openEditForm(item) {
    setEditingItem(item);
    setForm(isProducts
      ? {
        categoryId: item.categoryId || '',
        name: item.name || '',
        description: item.description || '',
        price: typeof item.price === 'string' ? item.price : item.price?.$numberDecimal || '',
        imageUrl: item.imageUrl?.[0] || '',
        isAvailable: item.isAvailable !== false,
      }
      : {
        name: item.name || '',
        description: item.description || '',
        displayOrder: String(item.displayOrder ?? 0),
      });
    setError('');
    setSuccess('');
    setIsFormOpen(true);
  }

  async function saveItem(event) {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setSuccess('');
    const body = isProducts
      ? {
        categoryId: form.categoryId,
        name: form.name.trim(),
        description: form.description.trim(),
        price: form.price,
        imageUrl: form.imageUrl.trim() ? [form.imageUrl.trim()] : [],
        isAvailable: form.isAvailable,
      }
      : {
        name: form.name.trim(),
        description: form.description.trim(),
        displayOrder: Number(form.displayOrder),
      };

    try {
      const endpoint = `/establishments/${selectedId}/${isProducts ? 'products' : 'categories'}`;
      await apiRequest(
        editingItem ? `${endpoint}/${editingItem.id}` : endpoint,
        {
          method: editingItem ? 'PATCH' : 'POST',
          body,
          token: getAccessToken(),
        },
      );
      setSuccess(`${isProducts ? 'Produit' : 'Catégorie'} ${editingItem ? 'mis à jour' : 'créé'} avec succès.`);
      setIsFormOpen(false);
      await loadData();
    } catch (requestError) {
      setError(requestError.message || 'Impossible d’enregistrer cet élément.');
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteItem(item) {
    if (!window.confirm(`Supprimer « ${item.name} » ?`)) return;
    setError('');
    setSuccess('');
    try {
      await apiRequest(
        `/establishments/${selectedId}/${isProducts ? 'products' : 'categories'}/${item.id}`,
        { method: 'DELETE', token: getAccessToken() },
      );
      setSuccess(`${isProducts ? 'Produit' : 'Catégorie'} supprimé.`);
      await loadData();
    } catch (requestError) {
      setError(requestError.message || 'Impossible de supprimer cet élément.');
    }
  }

  async function toggleAvailability(product) {
    setError('');
    setSuccess('');
    try {
      await apiRequest(
        `/establishments/${selectedId}/products/${product.id}/availability`,
        {
          method: 'PATCH',
          body: { isAvailable: !product.isAvailable },
          token: getAccessToken(),
        },
      );
      await loadData();
    } catch (requestError) {
      setError(requestError.message || 'Impossible de modifier la disponibilité.');
    }
  }

  const columns = isProducts
    ? [
      {
        key: 'name',
        label: 'Produit',
        render: (item) => (
          <div className="flex items-center gap-3">
            {item.imageUrl?.[0]
              ? <img src={item.imageUrl[0]} alt="" className="h-10 w-10 rounded-lg object-cover" loading="lazy" />
              : <span className="h-10 w-10 rounded-lg bg-surface-container" />}
            <span>
              <span className="block font-semibold">{item.name}</span>
              <span className="text-xs text-on-surface-variant">
                {categories.find((category) => category.id === item.categoryId)?.name || 'Catégorie indisponible'}
              </span>
            </span>
          </div>
        ),
      },
      { key: 'price', label: 'Prix', render: (item) => <span className="font-semibold">{priceText(item.price)}</span> },
      {
        key: 'availability',
        label: 'Disponibilité',
        render: (item) => (
          <button type="button" onClick={() => toggleAvailability(item)} aria-label={`Modifier la disponibilité de ${item.name}`}>
            <Badge tone={item.isAvailable ? 'green' : 'gray'}>
              {item.isAvailable ? 'Disponible' : 'Indisponible'}
            </Badge>
          </button>
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        render: (item) => <ItemActions onEdit={() => openEditForm(item)} onDelete={() => deleteItem(item)} />,
      },
    ]
    : [
      { key: 'name', label: 'Catégorie', render: (item) => <span className="font-semibold">{item.name}</span> },
      { key: 'description', label: 'Description', render: (item) => item.description || '—' },
      { key: 'displayOrder', label: 'Ordre', render: (item) => item.displayOrder ?? 0 },
      {
        key: 'actions',
        label: 'Actions',
        render: (item) => <ItemActions onEdit={() => openEditForm(item)} onDelete={() => deleteItem(item)} />,
      },
    ];

  const title = isProducts ? 'Produits' : 'Catégories';

  return (
    <>
      <PageHeader
        eyebrow="Votre carte"
        title={title}
        description={isProducts
          ? 'Gérez les produits, leurs prix, leurs photos et leur disponibilité.'
          : 'Organisez les catégories affichées sur votre menu.'}
        action={(
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadData} disabled={isLoading || !selectedId}>
              <RefreshCw size={15} /> Actualiser
            </Button>
            <Button onClick={openCreateForm} disabled={!selectedId || isLoading || (isProducts && categories.length === 0)}>
              <Plus size={16} /> Ajouter
            </Button>
          </div>
        )}
      />

      {establishmentError && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{establishmentError}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}
      {success && <p role="status" className="mb-4 rounded-xl bg-secondary/10 px-4 py-3 text-sm text-secondary">{success}</p>}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <ManagerEstablishmentPicker
          establishments={establishments}
          selectedId={selectedId}
          onChange={setSelectedId}
          isLoading={isLoadingEstablishments}
        />
        <div className="w-full sm:max-w-xs">
          <SearchBox value={search} onChange={setSearch} placeholder={`Rechercher ${title.toLowerCase()}…`} />
        </div>
      </div>

      <p className="mb-3 text-sm text-on-surface-variant">
        {isLoading ? 'Chargement…' : `${filteredItems.length} ${title.toLowerCase()}`}
      </p>
      {isLoading
        ? <p role="status" className="py-8 text-center text-sm text-on-surface-variant">Chargement de la carte…</p>
        : (
          <DataTable
            columns={columns}
            rows={filteredItems}
            emptyMessage={selectedId
              ? `Aucun élément dans ${title.toLowerCase()}.`
              : 'Créez d’abord un établissement pour gérer sa carte.'}
          />
        )}

      <Modal
        open={isFormOpen}
        onClose={() => {
          if (!isSaving) setIsFormOpen(false);
        }}
        title={`${editingItem ? 'Modifier' : 'Ajouter'} ${isProducts ? 'un produit' : 'une catégorie'}`}
      >
        <form onSubmit={saveItem} className="space-y-4">
          {isProducts && (
            <label className="grid gap-2 text-sm font-semibold text-on-surface">
              Catégorie
              <select
                required
                value={form.categoryId}
                onChange={(event) => setForm((current) => ({ ...current, categoryId: event.target.value }))}
                className="rounded-xl border border-outline-variant bg-white px-4 py-3 font-normal"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
          )}
          <Field
            label={isProducts ? 'Nom du produit' : 'Nom de la catégorie'}
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            maxLength={isProducts ? 160 : 120}
            required
          />
          <Field
            label="Description"
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            maxLength={isProducts ? 2000 : 1000}
          />
          {isProducts
            ? (
              <>
                <Field
                  label="Prix (TND)"
                  type="number"
                  min="0"
                  step="0.001"
                  value={form.price}
                  onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
                  required
                />
                <Field
                  label="URL de l’image (facultatif)"
                  type="url"
                  value={form.imageUrl}
                  onChange={(event) => setForm((current) => ({ ...current, imageUrl: event.target.value }))}
                />
                {editingItem && (
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={form.isAvailable}
                      onChange={(event) => setForm((current) => ({ ...current, isAvailable: event.target.checked }))}
                    />
                    Disponible sur le menu
                  </label>
                )}
              </>
            )
            : (
              <Field
                label="Ordre d’affichage"
                type="number"
                min="0"
                step="1"
                value={form.displayOrder}
                onChange={(event) => setForm((current) => ({ ...current, displayOrder: event.target.value }))}
              />
            )}
          <Button type="submit" className="w-full" disabled={isSaving}>
            {isSaving ? <RefreshCw size={15} className="animate-spin" /> : <Check size={16} />}
            {isSaving ? 'Enregistrement…' : editingItem ? 'Enregistrer' : 'Créer'}
          </Button>
        </form>
      </Modal>
    </>
  );
}

function ItemActions({ onEdit, onDelete }) {
  return (
    <div className="flex justify-end gap-1">
      <button type="button" onClick={onEdit} aria-label="Modifier" className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container hover:text-primary">
        <Edit3 size={15} />
      </button>
      <button type="button" onClick={onDelete} aria-label="Supprimer" className="rounded-lg p-2 text-on-surface-variant hover:bg-red-50 hover:text-error">
        <Trash2 size={15} />
      </button>
    </div>
  );
}
