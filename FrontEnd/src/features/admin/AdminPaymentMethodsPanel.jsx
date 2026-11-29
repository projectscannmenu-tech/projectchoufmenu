import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, ToggleLeft, ToggleRight } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';

const emptyForm = { name: '', type: 'BankTransfer', instructions: '', status: 'Active' };
const methodLabels = {
  BankTransfer: 'Virement bancaire',
  D17: 'D17',
  Other: 'Autre',
};

function methodId(method) {
  return method.id ?? method._id;
}

export default function AdminPaymentMethodsPanel() {
  const [methods, setMethods] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [open, setOpen] = useState(false);

  const loadMethods = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const { data } = await apiRequest('/payment-methods', { token: getAccessToken() });
      if (!Array.isArray(data)) throw new Error('La réponse des moyens de paiement est invalide.');
      setMethods(data);
    } catch (requestError) {
      setError(requestError.message || 'Impossible de charger les moyens de paiement.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMethods();
  }, [loadMethods]);

  function openForm(method = null) {
    setEditing(method);
    setForm(method ? {
      name: method.name ?? '',
      type: method.type ?? 'Other',
      instructions: method.instructions ?? '',
      status: method.status ?? 'Active',
    } : emptyForm);
    setError('');
    setSuccess('');
    setOpen(true);
  }

  async function saveMethod(event) {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setSuccess('');
    try {
      const id = editing ? methodId(editing) : null;
      const { data } = await apiRequest(
        id ? `/payment-methods/${id}` : '/payment-methods',
        {
          method: id ? 'PATCH' : 'POST',
          token: getAccessToken(),
          body: {
            name: form.name.trim(),
            type: form.type,
            instructions: form.instructions.trim(),
            ...(id ? { status: form.status } : {}),
          },
        },
      );
      setMethods((current) => id
        ? current.map((item) => (methodId(item) === id ? data : item))
        : [data, ...current]);
      setOpen(false);
      setSuccess(editing ? 'Moyen de paiement modifié.' : 'Moyen de paiement ajouté.');
    } catch (requestError) {
      setError(requestError.message || 'Impossible d’enregistrer ce moyen de paiement.');
    } finally {
      setIsSaving(false);
    }
  }

  async function changeStatus(method, status) {
    const id = methodId(method);
    setBusyId(id);
    setError('');
    setSuccess('');
    try {
      const { data } = await apiRequest(`/payment-methods/${id}/status`, {
        method: 'PATCH',
        token: getAccessToken(),
        body: { status },
      });
      setMethods((current) => current.map((item) => (methodId(item) === id ? data : item)));
      setSuccess(status === 'Active' ? 'Moyen de paiement réactivé.' : 'Moyen de paiement désactivé.');
    } catch (requestError) {
      setError(requestError.message || 'Impossible de modifier ce moyen de paiement.');
    } finally {
      setBusyId(null);
    }
  }

  const columns = [
    { key: 'name', label: 'Moyen', render: (method) => <span className="font-semibold">{method.name}</span> },
    { key: 'type', label: 'Type', render: (method) => methodLabels[method.type] ?? method.type },
    {
      key: 'instructions',
      label: 'Instructions',
      render: (method) => <span className="line-clamp-2 max-w-md text-sm">{method.instructions}</span>,
    },
    {
      key: 'status',
      label: 'Statut',
      render: (method) => (
        <Badge tone={method.status === 'Active' ? 'green' : 'gray'}>
          {method.status === 'Active' ? 'Actif' : 'Inactif'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (method) => (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => openForm(method)}>
            <Pencil size={14} /> Modifier
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={busyId === methodId(method)}
            onClick={() => changeStatus(method, method.status === 'Active' ? 'Inactive' : 'Active')}
          >
            {method.status === 'Active' ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
            {method.status === 'Active' ? 'Désactiver' : 'Activer'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <section className="space-y-4">
      {error && <p role="alert" className="rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}
      {success && <p role="status" className="rounded-xl bg-secondary/10 px-4 py-3 text-sm text-secondary">{success}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-lg font-semibold">Moyens de paiement</h2>
          <p className="text-sm text-on-surface-variant">Les méthodes inactives ne sont plus proposées aux gérants.</p>
        </div>
        <Button onClick={() => openForm()}>
          <Plus size={16} /> Ajouter un moyen
        </Button>
      </div>
      {isLoading
        ? <p role="status" className="py-8 text-center text-sm text-on-surface-variant">Chargement…</p>
        : <DataTable columns={columns} rows={methods} emptyMessage="Aucun moyen de paiement configuré." />}

      <Modal open={open} onClose={() => !isSaving && setOpen(false)} title={editing ? 'Modifier le moyen de paiement' : 'Configurer un moyen de paiement'}>
        <form onSubmit={saveMethod} className="space-y-4">
          <label className="grid gap-1.5 text-sm font-medium">
            Nom affiché
            <input
              required
              maxLength={120}
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Type
            <select
              value={form.type}
              onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}
              className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
            >
              <option value="BankTransfer">Virement bancaire</option>
              <option value="D17">D17</option>
              <option value="Other">Autre</option>
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Instructions
            <textarea
              required
              maxLength={4000}
              rows={5}
              value={form.instructions}
              onChange={(event) => setForm((current) => ({ ...current, instructions: event.target.value }))}
              className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
            />
          </label>
          {editing && (
            <label className="grid gap-1.5 text-sm font-medium">
              Statut
              <select
                value={form.status}
                onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
                className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
              >
                <option value="Active">Actif</option>
                <option value="Inactive">Inactif</option>
              </select>
            </label>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={isSaving} onClick={() => setOpen(false)}>Annuler</Button>
            <Button type="submit" disabled={isSaving}>{isSaving ? 'Enregistrement…' : 'Enregistrer'}</Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
