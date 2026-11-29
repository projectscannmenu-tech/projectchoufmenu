import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Edit3, Plus, QrCode, RefreshCw, Trash2 } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Field from '../../components/ui/Field.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';
import ManagerEstablishmentPicker from './ManagerEstablishmentPicker.jsx';
import useManagerEstablishments from './useManagerEstablishments.js';

function idOf(record) {
  return record?.id ?? record?._id ?? '';
}

export default function ManagerTablesPage() {
  const {
    establishments,
    selectedId,
    setSelectedId,
    isLoading: isLoadingEstablishments,
    error: establishmentError,
  } = useManagerEstablishments();
  const [tables, setTables] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [tableNumber, setTableNumber] = useState('');
  const loadSequence = useRef(0);

  const loadTables = useCallback(async () => {
    const requestId = ++loadSequence.current;
    if (!selectedId) {
      setTables([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const { data } = await apiRequest(
        `/establishments/${selectedId}/tables`,
        { token: getAccessToken() },
      );
      if (!Array.isArray(data)) throw new Error('La réponse des tables est invalide.');
      if (requestId !== loadSequence.current) return;
      setTables(data.map((table) => ({ ...table, id: idOf(table) })));
    } catch (requestError) {
      if (requestId !== loadSequence.current) return;
      setError(requestError.message || 'Impossible de charger les tables.');
      setTables([]);
    } finally {
      if (requestId === loadSequence.current) setIsLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

  function openForm(table = null) {
    setEditingTable(table);
    setTableNumber(table?.tableNumber || '');
    setError('');
    setSuccess('');
    setIsOpen(true);
  }

  async function saveTable(event) {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setSuccess('');
    const endpoint = `/establishments/${selectedId}/tables`;
    try {
      await apiRequest(
        editingTable ? `${endpoint}/${editingTable.id}` : endpoint,
        {
          method: editingTable ? 'PATCH' : 'POST',
          body: { tableNumber: tableNumber.trim() },
          token: getAccessToken(),
        },
      );
      setSuccess(`Table ${tableNumber.trim()} ${editingTable ? 'mise à jour' : 'créée'}.`);
      setIsOpen(false);
      await loadTables();
    } catch (requestError) {
      setError(requestError.message || 'Impossible d’enregistrer la table.');
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteTable(table) {
    if (!window.confirm(`Supprimer la table ${table.tableNumber} ?`)) return;
    setError('');
    setSuccess('');
    try {
      await apiRequest(
        `/establishments/${selectedId}/tables/${table.id}`,
        { method: 'DELETE', token: getAccessToken() },
      );
      setSuccess(`Table ${table.tableNumber} supprimée.`);
      await loadTables();
    } catch (requestError) {
      setError(requestError.message || 'Impossible de supprimer cette table.');
    }
  }

  const columns = [
    { key: 'tableNumber', label: 'Table', render: (table) => <span className="font-semibold">{table.tableNumber}</span> },
    {
      key: 'qr',
      label: 'QR Code',
      render: () => <Badge tone="green">Généré à la demande</Badge>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (table) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="outline" to="/gerant/qr-codes" aria-label={`QR code de la table ${table.tableNumber}`}>
            <QrCode size={14} /> QR
          </Button>
          <button type="button" onClick={() => openForm(table)} aria-label={`Modifier la table ${table.tableNumber}`} className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container hover:text-primary">
            <Edit3 size={15} />
          </button>
          <button type="button" onClick={() => deleteTable(table)} aria-label={`Supprimer la table ${table.tableNumber}`} className="rounded-lg p-2 text-on-surface-variant hover:bg-red-50 hover:text-error">
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Votre salle"
        title="Gestion des tables"
        description="Créez et gérez les tables de l’établissement. Une table liée à des commandes historiques ne peut pas être supprimée."
        action={(
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadTables} disabled={isLoading || !selectedId}>
              <RefreshCw size={15} /> Actualiser
            </Button>
            <Button onClick={() => openForm()} disabled={!selectedId || isLoading}>
              <Plus size={16} /> Ajouter une table
            </Button>
          </div>
        )}
      />
      {establishmentError && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{establishmentError}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}
      {success && <p role="status" className="mb-4 rounded-xl bg-secondary/10 px-4 py-3 text-sm text-secondary">{success}</p>}
      <div className="mb-5">
        <ManagerEstablishmentPicker
          establishments={establishments}
          selectedId={selectedId}
          onChange={setSelectedId}
          isLoading={isLoadingEstablishments}
        />
      </div>
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <Card className="p-4">
          <p className="text-xs text-on-surface-variant">Tables enregistrées</p>
          <p className="mt-1 font-headline text-2xl font-bold">{isLoading ? '…' : tables.length}</p>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-secondary-container text-secondary"><QrCode size={18} /></span>
          <p className="text-sm text-on-surface-variant">Les QR Codes sont générés depuis la page QR Codes.</p>
        </Card>
      </div>
      {isLoading
        ? <p role="status" className="py-8 text-center text-sm text-on-surface-variant">Chargement des tables…</p>
        : <DataTable columns={columns} rows={tables} emptyMessage="Aucune table n’est enregistrée pour cet établissement." />}

      <Modal
        open={isOpen}
        onClose={() => {
          if (!isSaving) setIsOpen(false);
        }}
        title={editingTable ? 'Modifier une table' : 'Ajouter une table'}
      >
        <form onSubmit={saveTable} className="space-y-4">
          <Field
            label="Numéro ou nom de table"
            value={tableNumber}
            onChange={(event) => setTableNumber(event.target.value)}
            maxLength={40}
            required
          />
          <Button type="submit" className="w-full" disabled={isSaving}>
            {isSaving ? <RefreshCw size={15} className="animate-spin" /> : <Check size={16} />}
            {isSaving ? 'Enregistrement…' : editingTable ? 'Enregistrer' : 'Créer la table'}
          </Button>
        </form>
      </Modal>
    </>
  );
}
