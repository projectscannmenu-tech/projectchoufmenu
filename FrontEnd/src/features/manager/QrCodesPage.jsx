import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Copy, Download, Printer, RefreshCw } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { getAccessToken } from '../auth/authStorage.js';
import { tablesService } from '../../services/tablesService.js';
import { useManagerEstablishments } from './ManagerEstablishmentContext.jsx';

const getId = (item) => item._id || item.id;

export default function QrCodesPage() {
  const token = getAccessToken();
  const [searchParams] = useSearchParams();
  const { activeEstablishmentId, activeEstablishment } = useManagerEstablishments();

  const [tables, setTables] = useState([]);
  const [selectedId, setSelectedId] = useState(searchParams.get('table') || '');
  const [qr, setQr] = useState(null); // { qrCodeUrl, qrImageUrl }
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadTables = useCallback(async () => {
    if (!activeEstablishmentId) { setTables([]); setLoading(false); return; }
    setLoading(true);
    setError('');
    try {
      const res = await tablesService.list(activeEstablishmentId, token);
      const list = (res.data ?? []).slice().sort((a, b) =>
        a.tableNumber.localeCompare(b.tableNumber, undefined, { numeric: true }));
      setTables(list);
      setSelectedId((current) =>
        list.some((t) => getId(t) === current) ? current : (list[0] ? getId(list[0]) : ''));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [activeEstablishmentId, token]);

  useEffect(() => { loadTables(); }, [loadTables]);

  const selected = tables.find((t) => getId(t) === selectedId);

  // Affiche le QR déjà enregistré, sinon le génère
  const generate = useCallback(async (table) => {
    if (!table) { setQr(null); return; }
    setGenerating(true);
    setError('');
    setMessage('');
    try {
      const res = await tablesService.generateQr(activeEstablishmentId, getId(table), token);
      setQr({ qrCodeUrl: res.data.qrCodeUrl, qrImageUrl: res.data.qrImageUrl });
    } catch (err) {
      setQr(null);
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }, [activeEstablishmentId, token]);

  useEffect(() => { generate(selected); }, [selectedId, tables.length]); // eslint-disable-line react-hooks/exhaustive-deps

  function copyLink() {
    if (!qr?.qrCodeUrl) return;
    navigator.clipboard?.writeText(qr.qrCodeUrl).then(
      () => setMessage('Lien copié dans le presse-papiers.'),
      () => setMessage(`Copie impossible. Lien : ${qr.qrCodeUrl}`),
    );
  }

  function downloadQr() {
    if (!qr?.qrImageUrl) return;
    const link = document.createElement('a');
    link.href = qr.qrImageUrl;
    link.download = `qr-table-${selected.tableNumber}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setMessage(`QR Code de la table ${selected.tableNumber} téléchargé.`);
  }

  // Imprime les QR de toutes les tables (une page par QR)
  async function printAll() {
    setMessage('Préparation de l’impression…');
    try {
      const items = await Promise.all(tables.map(async (table) => {
        const res = await tablesService.generateQr(activeEstablishmentId, getId(table), token);
        return { number: table.tableNumber, image: res.data.qrImageUrl };
      }));
      const win = window.open('', '_blank');
      if (!win) { setMessage('Autorisez les pop-ups pour imprimer.'); return; }
      const name = (activeEstablishment?.name || '').replace(/</g, '&lt;');
      win.document.write(`<!doctype html><html><head><title>QR Codes</title>
        <style>
          body{font-family:sans-serif;margin:0}
          .page{page-break-after:always;text-align:center;padding:60px 20px}
          .page:last-child{page-break-after:auto}
          h1{font-size:32px;margin:0 0 8px} h2{font-size:48px;margin:0 0 24px}
          img{width:360px;height:360px} p{color:#666;margin-top:16px}
        </style></head><body>
        ${items.map((i) => `<div class="page"><h1>${name}</h1><h2>Table ${String(i.number).replace(/</g, '&lt;')}</h2>
          <img src="${i.image}" alt="QR"/><p>Scannez pour découvrir la carte</p></div>`).join('')}
        </body></html>`);
      win.document.close();
      win.onload = () => { win.focus(); win.print(); };
      setMessage('');
    } catch (err) {
      setError(err.message);
    }
  }

  if (!activeEstablishmentId) {
    return (
      <>
        <PageHeader eyebrow="Scannez, découvrez, savourez" title="Vos QR Codes" description="Un code unique par table." />
        <Card className="p-8 text-center text-sm text-on-surface-variant">
          Créez ou choisissez d’abord un établissement.
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Scannez, découvrez, savourez"
        title="Vos QR Codes"
        description="Chaque table dispose d’un code unique qui ouvre directement votre menu numérique."
        action={<Button onClick={printAll} disabled={tables.length === 0}><Printer size={16} />Imprimer les QR Codes</Button>}
      />

      {loading && <p className="text-sm text-on-surface-variant">Chargement…</p>}

      {!loading && tables.length === 0 && (
        <Card className="p-8 text-center text-sm text-on-surface-variant">
          Aucune table. Créez-en d’abord dans l’onglet « Tables ».
        </Card>
      )}

      {tables.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
          <Card className="p-5 sm:p-7">
            <label className="mb-5 grid gap-2 text-sm font-semibold">
              Choisir une table
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="rounded-xl border border-outline-variant bg-white px-4 py-3 font-normal"
              >
                {tables.map((t) => <option key={getId(t)} value={getId(t)}>Table {t.tableNumber}</option>)}
              </select>
            </label>

            <div className="mx-auto grid max-w-sm place-items-center rounded-3xl bg-surface-container-low p-8 text-center">
              <div className="grid h-[250px] w-[250px] place-items-center rounded-2xl bg-white p-3 shadow-sm">
                {generating && <span className="text-xs text-on-surface-variant">Génération…</span>}
                {!generating && qr?.qrImageUrl && <img src={qr.qrImageUrl} alt={`QR Code table ${selected?.tableNumber}`} className="h-full w-full" />}
              </div>
              <p className="mt-5 font-headline text-xl font-bold">Table {selected?.tableNumber} · {activeEstablishment?.name}</p>
              <p className="mt-1 text-xs text-on-surface-variant">Scannez pour découvrir la carte et commander</p>
            </div>

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Button variant="secondary" onClick={copyLink} disabled={!qr}><Copy size={15} />Copier le lien</Button>
              <Button variant="outline" onClick={downloadQr} disabled={!qr}><Download size={15} />Télécharger</Button>
              <Button variant="outline" onClick={() => generate(selected)} disabled={generating}><RefreshCw size={15} />Régénérer</Button>
            </div>

            {error && <p role="alert" className="mt-3 text-center text-xs font-semibold text-error">{error}</p>}
            {message && <p role="status" className="mt-3 break-all text-center text-xs text-secondary">{message}</p>}
          </Card>

          <Card className="h-fit p-5">
            <h2 className="mb-3 font-headline text-lg font-semibold">Lien du menu</h2>
            {qr?.qrCodeUrl
              ? <a href={qr.qrCodeUrl} target="_blank" rel="noreferrer" className="break-all text-sm font-semibold text-primary underline decoration-primary/30 underline-offset-4">{qr.qrCodeUrl}</a>
              : <p className="text-sm text-on-surface-variant">—</p>}
            <p className="mt-4 text-xs leading-5 text-on-surface-variant">
              Les changements de votre carte sont visibles immédiatement, sans réimprimer les codes.
            </p>
          </Card>
        </div>
      )}
    </>
  );
}