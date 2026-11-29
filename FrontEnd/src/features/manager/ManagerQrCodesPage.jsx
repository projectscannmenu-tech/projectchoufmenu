import { useCallback, useEffect, useRef, useState } from 'react';
import { Copy, Download, Printer, QrCode, RefreshCw } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';
import ManagerEstablishmentPicker from './ManagerEstablishmentPicker.jsx';
import useManagerEstablishments from './useManagerEstablishments.js';

function idOf(record) {
  return record?.id ?? record?._id ?? '';
}

export default function ManagerQrCodesPage() {
  const {
    establishments,
    selectedId,
    setSelectedId,
    selectedEstablishment,
    isLoading: isLoadingEstablishments,
    error: establishmentError,
  } = useManagerEstablishments();
  const [tables, setTables] = useState([]);
  const [tableId, setTableId] = useState('');
  const [qr, setQr] = useState(null);
  const [isLoadingTables, setIsLoadingTables] = useState(false);
  const [isLoadingQr, setIsLoadingQr] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const loadSequence = useRef(0);

  const loadTables = useCallback(async () => {
    const requestId = ++loadSequence.current;
    if (!selectedId) {
      setTables([]);
      setTableId('');
      setQr(null);
      setIsLoadingTables(false);
      return;
    }
    setIsLoadingTables(true);
    setError('');
    setMessage('');
    setQr(null);
    try {
      const { data } = await apiRequest(
        `/establishments/${selectedId}/tables`,
        { token: getAccessToken() },
      );
      if (!Array.isArray(data)) throw new Error('La réponse des tables est invalide.');
      if (requestId !== loadSequence.current) return;
      const normalized = data.map((table) => ({ ...table, id: idOf(table) }));
      setTables(normalized);
      setTableId((current) => (
        normalized.some((table) => table.id === current)
          ? current
          : normalized[0]?.id ?? ''
      ));
    } catch (requestError) {
      if (requestId !== loadSequence.current) return;
      setError(requestError.message || 'Impossible de charger les tables.');
      setTables([]);
      setTableId('');
    } finally {
      if (requestId === loadSequence.current) setIsLoadingTables(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

  useEffect(() => {
    let active = true;
    if (!selectedId || !tableId) {
      setQr(null);
      return () => {
        active = false;
      };
    }

    setIsLoadingQr(true);
    setError('');
    apiRequest(`/establishments/${selectedId}/tables/${tableId}/qr`, {
      token: getAccessToken(),
    })
      .then(({ data }) => {
        if (!data?.url || !data?.qrCodeDataUrl) {
          throw new Error('Le QR Code reçu du serveur est incomplet.');
        }
        if (active) setQr(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Impossible de générer le QR Code.');
      })
      .finally(() => {
        if (active) setIsLoadingQr(false);
      });

    return () => {
      active = false;
    };
  }, [selectedId, tableId]);

  const selectedTable = tables.find((table) => table.id === tableId);

  async function copyUrl() {
    if (!qr?.url) return;
    try {
      await navigator.clipboard.writeText(qr.url);
      setMessage('Lien copié dans le presse-papiers.');
    } catch {
      setMessage(`Copiez ce lien : ${qr.url}`);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Menu numérique"
        title="QR Codes des tables"
        description="Chaque QR Code est généré par le serveur pour ouvrir le menu de la table sélectionnée."
        action={(
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadTables} disabled={isLoadingTables || !selectedId}>
              <RefreshCw size={15} /> Actualiser
            </Button>
            <Button variant="outline" onClick={() => window.print()} disabled={!qr}>
              <Printer size={15} /> Imprimer
            </Button>
          </div>
        )}
      />

      {establishmentError && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{establishmentError}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}
      {message && <p role="status" className="mb-4 break-all rounded-xl bg-secondary/10 px-4 py-3 text-sm text-secondary">{message}</p>}

      <div className="mb-5 grid gap-4 md:grid-cols-2">
        <ManagerEstablishmentPicker
          establishments={establishments}
          selectedId={selectedId}
          onChange={setSelectedId}
          isLoading={isLoadingEstablishments}
        />
        <label className="grid gap-2 text-sm font-semibold text-on-surface">
          Table
          <select
            value={tableId}
            onChange={(event) => {
              setTableId(event.target.value);
              setMessage('');
            }}
            disabled={isLoadingTables || tables.length === 0}
            className="w-full rounded-xl border border-outline-variant bg-white px-4 py-3 font-normal outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
          >
            {isLoadingTables && <option value="">Chargement…</option>}
            {!isLoadingTables && tables.length === 0 && <option value="">Aucune table disponible</option>}
            {tables.map((table) => (
              <option key={table.id} value={table.id}>Table {table.tableNumber}</option>
            ))}
          </select>
        </label>
      </div>

      {isLoadingQr
        ? <p role="status" className="py-8 text-center text-sm text-on-surface-variant">Génération du QR Code…</p>
        : qr && selectedTable
          ? (
            <div className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
              <Card className="grid place-items-center p-6 text-center sm:p-8">
                <div>
                  <img
                    src={qr.qrCodeDataUrl}
                    alt={`QR Code de la table ${selectedTable.tableNumber}`}
                    className="mx-auto h-64 w-64 rounded-xl bg-white object-contain p-2"
                  />
                  <h2 className="mt-4 font-headline text-xl font-bold">
                    {selectedEstablishment?.name || 'Établissement'} · Table {selectedTable.tableNumber}
                  </h2>
                  <p className="mt-1 break-all text-xs text-on-surface-variant">{qr.url}</p>
                </div>
              </Card>
              <Card className="h-fit p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                    <QrCode size={18} />
                  </span>
                  <h2 className="font-headline text-lg font-semibold">Utiliser ce QR Code</h2>
                </div>
                <p className="mt-3 text-sm leading-6 text-on-surface-variant">
                  Le code pointe vers l’URL calculée par le Backend pour cette table.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button onClick={copyUrl}><Copy size={15} /> Copier le lien</Button>
                  <a
                    href={qr.qrCodeDataUrl}
                    download={`choufmenu-${selectedTable.tableNumber}-qr.png`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-outline-variant bg-white px-5 py-3 text-sm font-semibold text-on-surface hover:bg-surface-container-low"
                  >
                    <Download size={15} /> Télécharger PNG
                  </a>
                </div>
              </Card>
            </div>
          )
          : (
            <Card className="p-6 text-center text-sm text-on-surface-variant">
              {tables.length === 0
                ? 'Aucune table réelle à encoder. Ajoutez une table avant de générer son QR Code.'
                : 'Sélectionnez une table pour générer son QR Code.'}
            </Card>
          )}
    </>
  );
}
