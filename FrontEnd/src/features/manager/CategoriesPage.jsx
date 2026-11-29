import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Edit3, Plus, Trash2 } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Field from '../../components/ui/Field.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import SearchBox from '../../components/ui/SearchBox.jsx';
import { getAccessToken } from '../auth/authStorage.js';
import { categoriesService } from '../../services/categoriesService.js';
import { useManagerEstablishments } from './ManagerEstablishmentContext.jsx';

const emptyForm = { name: '', description: '', displayOrder: '' };
const getId = (item) => item._id || item.id;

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

export default function CategoriesPage() {
  const token = getAccessToken();
  const { activeEstablishmentId, activeEstablishment } = useManagerEstablishments();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [search, setSearch] = useState('');

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    if (!activeEstablishmentId) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setPageError('');
    try {
      const res = await categoriesService.list(activeEstablishmentId, token);
      setItems(res.data ?? []);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  }, [activeEstablishmentId, token]);

  // se recharge quand on change d'établissement actif
  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(
    () => items.filter((item) => `${item.name} ${item.description || ''}`
      .toLowerCase().includes(search.toLowerCase())),
    [items, search],
  );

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
      description: item.description || '',
      displayOrder: item.displayOrder ?? '',
    });
    setFormError('');
    setOpen(true);
  }

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
      };
      // l'ordre est optionnel : vide = le backend ne le change pas
      if (form.displayOrder !== '') payload.displayOrder = Number(form.displayOrder);

      if (editing) {
        await categoriesService.update(activeEstablishmentId, getId(editing), payload, token);
      } else {
        await categoriesService.create(activeEstablishmentId, payload, token);
      }
      setOpen(false);
      await load();
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Supprimer la catégorie « ${item.name} » ?`)) return;
    try {
      await categoriesService.remove(activeEstablishmentId, getId(item), token);
      await load();
    } catch (error) {
      setPageError(error.message);
    }
  }

  const columns = [
    { key: 'name', label: 'Catégorie', render: (row) => <span className="font-semibold">{row.name}</span> },
    { key: 'description', label: 'Description' },
    { key: 'displayOrder', label: 'Ordre', render: (row) => `#${row.displayOrder ?? 0}` },
    { key: 'actions', label: '', render: (row) => <RowActions onEdit={() => openEdit(row)} onDelete={() => remove(row)} /> },
  ];

  if (!activeEstablishmentId) {
    return (
      <>
        <PageHeader eyebrow="Votre carte" title="Catégories" description="Organisez votre carte pour aider vos convives à trouver leur bonheur." />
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
        title="Catégories"
        description="Organisez votre carte pour aider vos convives à trouver leur bonheur."
        action={<Button onClick={openCreate}><Plus size={17} />Ajouter une catégorie</Button>}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-on-surface-variant">
          {filtered.length} élément{filtered.length === 1 ? '' : 's'}
        </p>
        <div className="w-full sm:max-w-xs">
          <SearchBox value={search} onChange={setSearch} placeholder="Rechercher des catégories…" />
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
        : <DataTable columns={columns} rows={filtered} emptyMessage="Aucune catégorie trouvée" />}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Modifier une catégorie' : 'Ajouter une catégorie'}
      >
        <form onSubmit={submit} className="space-y-4">
          <Field label="Nom" name="name" value={form.name} onChange={update} required />
          <Field label="Description" name="description" value={form.description} onChange={update} />
          <Field
            label="Ordre d’affichage (optionnel)"
            name="displayOrder"
            type="number"
            min="0"
            step="1"
            value={form.displayOrder}
            onChange={update}
          />
          {formError && <p role="alert" className="text-sm font-semibold text-error">{formError}</p>}
          <Button type="submit" className="w-full" disabled={saving}>
            <Check size={16} />
            {saving ? 'Enregistrement…' : editing ? 'Enregistrer les changements' : 'Ajouter'}
          </Button>
        </form>
      </Modal>
    </>
  );
}