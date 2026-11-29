import { useCallback, useEffect, useState } from 'react';
import { Check, Edit3, Plus, QrCode, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Field from '../../components/ui/Field.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { getAccessToken } from '../auth/authStorage.js';
import { tablesService } from '../../services/tablesService.js';
import { useManagerEstablishments } from './ManagerEstablishmentContext.jsx';

const getId = (item) => item._id || item.id;

export default function TablesPage() {
  const token = getAccessToken();
  const navigate = useNavigate();
  const { activeEstablishmentId, activeEstablishment } = useManagerEstablishments();

  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [number, setNumber] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    if (!activeEstablishmentId) { setTables([]); setLoading(false); return; }
    setLoading(true);
    setPageError('');
    try {
      const res = await tablesService.list(activeEstablishmentId, token);
      // tri numérique : 2 avant 10
      const list = (res.data ?? []).slice().sort((a, b) =>
        a.tableNumber.localeCompare(b.tableNumber, undefined, { numeric: true }));
      setTables(list);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  }, [activeEstablishmentId, token]);

  useEffect(() => { load(); }, [load]);

  function openCreate() { setEditing(null); setNumber(''); setFormError(''); setOpen(true); }
  function openEdit(table) { setEditing(table); setNumber(table.tableNumber); setFormError(''); setOpen(true); }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const data = { tableNumber: number.trim() };
      if (editing) await tablesService.update(activeEstablishmentId, getId(editing), data, token);
      else await tablesService.create(activeEstablishmentId, data, token);
      setOpen(false);
      await load();
    } catch (error) {
      setFormError(error.message); // ex : numéro déjà utilisé (409)
    } finally {
      setSaving(false);
    }
  }

  async function remove(table) {
    if (!window.confirm(`Supprimer la table ${table.tableNumber} ?`)) return;
    try {
      await tablesService.remove(activeEstablishmentId, getId(table), token);
      await load();
    } catch (error) {
      setPageError(error.message);
    }
  }

  if (!activeEstablishmentId) {
    return (
      <>
        <PageHeader eyebrow="Votre salle" title="Gestion des tables" description="Organisez vos QR Codes table par table." />
        <Card className="p-8 text-center text-sm text-on-surface-variant">
          Créez ou choisissez d’abord un établissement dans l’onglet « Établissement ».
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={`Votre salle · ${activeEstablishment?.name || ''}`}
        title="Gestion des tables"
        description="Créez vos tables, puis générez un QR Code unique pour chacune."
        action={<Button onClick={openCreate}><Plus size={17} />Ajouter une table</Button>}
      />

      <Card className="mb-6 w-fit p-4">
        <p className="text-xs text-on-surface-variant">Total des tables</p>
        <p className="mt-1 font-headline text-2xl font-bold">{tables.length}</p>
      </Card>

      {pageError && (
        <Card className="mb-4 p-4">
          <p role="alert" className="text-sm font-semibold text-error">{pageError}</p>
          <Button variant="outline" className="mt-3" onClick={load}>Réessayer</Button>
        </Card>
      )}

      {loading && <p className="text-sm text-on-surface-variant">Chargement…</p>}

      {!loading && !pageError && tables.length === 0 && (
        <Card className="p-8 text-center text-sm text-on-surface-variant">
          Aucune table. Cliquez sur « Ajouter une table ».
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tables.map((table) => (
          <Card key={getId(table)} className="flex items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-secondary-container font-headline text-lg font-bold text-secondary">
                {table.tableNumber}
              </span>
              <div>
                <p className="font-semibold">Table {table.tableNumber}</p>
                <p className="text-xs text-on-surface-variant">
                  {table.qrImageUrl ? 'QR Code généré' : 'QR Code non généré'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => navigate(`/gerant/qr-codes?table=${getId(table)}`)}
                aria-label={`QR Code de la table ${table.tableNumber}`}
                className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container hover:text-primary"
              ><QrCode size={16} /></button>
              <button onClick={() => openEdit(table)} aria-label="Modifier" className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container hover:text-primary"><Edit3 size={15} /></button>
              <button onClick={() => remove(table)} aria-label="Supprimer" className="rounded-lg p-2 text-on-surface-variant hover:bg-red-50 hover:text-error"><Trash2 size={15} /></button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Modifier la table' : 'Ajouter une table'}>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Numéro ou nom de la table" value={number} onChange={(e) => setNumber(e.target.value)} required />
          {formError && <p role="alert" className="text-sm font-semibold text-error">{formError}</p>}
          <Button type="submit" className="w-full" disabled={saving}>
            <Check size={16} />{saving ? 'Enregistrement…' : editing ? 'Enregistrer' : 'Créer la table'}
          </Button>
        </form>
      </Modal>
    </>
  );
}