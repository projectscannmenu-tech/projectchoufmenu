import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, RefreshCw, X } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Modal from '../../components/ui/Modal.jsx';
import SearchBox from '../../components/ui/SearchBox.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';

function paymentId(payment) {
  return payment.id ?? payment._id;
}

function relatedName(value, fields) {
  if (!value || typeof value !== 'object') return 'Non renseigné';
  return fields.map((field) => value[field]).find(Boolean) || 'Non renseigné';
}

function priceText(value) {
  const amount = typeof value === 'string'
    ? value
    : value?.$numberDecimal || '';
  return amount ? `${amount.replace('.', ',')} TND` : 'Non renseigné';
}

function formatDate(value) {
  if (!value) return 'Non renseignée';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Non renseignée'
    : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

export default function AdminPaymentsPanel({ onPaymentReviewed }) {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const loadPayments = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const query = new URLSearchParams();
      if (statusFilter) query.set('status', statusFilter);
      if (search.trim()) query.set('search', search.trim());
      const { data } = await apiRequest(
        `/payments${query.size ? `?${query.toString()}` : ''}`,
        { token: getAccessToken() },
      );
      if (!Array.isArray(data)) throw new Error('La réponse des paiements est invalide.');
      setPayments(data);
    } catch (requestError) {
      setError(requestError.message || 'Impossible de charger les paiements.');
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments, refreshVersion]);

  const pendingCount = useMemo(
    () => payments.filter((payment) => payment.status === 'Pending').length,
    [payments],
  );

  async function reviewPayment(status, event) {
    event.preventDefault();
    const id = paymentId(reviewTarget);
    if (!id) {
      setError('Identifiant de paiement manquant.');
      return;
    }
    setBusyId(id);
    setError('');
    setSuccess('');
    try {
      const body = {
        status,
        ...(status === 'Rejected' ? { rejectionReason: rejectionReason.trim() } : {}),
      };
      const { data } = await apiRequest(`/payments/${id}/review`, {
        method: 'PATCH',
        token: getAccessToken(),
        body,
      });
      setPayments((current) => current.map((payment) => (
        paymentId(payment) === id ? data : payment
      )));
      setReviewTarget(null);
      setRejectionReason('');
      setSuccess(status === 'Confirmed'
        ? 'Paiement confirmé; l’abonnement lié a été activé.'
        : 'Paiement refusé. L’abonnement reste en attente.');
      onPaymentReviewed?.();
    } catch (requestError) {
      setError(requestError.message || 'Impossible de traiter cette demande.');
    } finally {
      setBusyId(null);
    }
  }

  const columns = [
    {
      key: 'manager',
      label: 'Gérant / établissement',
      render: (payment) => (
        <div className="min-w-40">
          <p className="font-semibold">{relatedName(payment.managerId, ['fullName', 'email'])}</p>
          <p className="mt-1 text-xs text-on-surface-variant">
            {relatedName(payment.establishmentId, ['name'])}
          </p>
        </div>
      ),
    },
    {
      key: 'offerSnapshot',
      label: 'Offre / montant',
      render: (payment) => (
        <div>
          <p className="font-medium">{payment.offerSnapshot?.name || 'Offre historique'}</p>
          <p className="mt-1 text-xs text-on-surface-variant">
            {priceText(payment.offerSnapshot?.priceTnd)}
            {payment.offerSnapshot?.durationInMonths
              ? ` · ${payment.offerSnapshot.durationInMonths} mois`
              : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'paymentMethodSnapshot',
      label: 'Paiement',
      render: (payment) => (
        <div>
          <p>{payment.paymentMethodSnapshot?.name || 'Moyen non renseigné'}</p>
          <p className="mt-1 break-all text-xs text-on-surface-variant">
            Réf. {payment.transactionReference}
          </p>
        </div>
      ),
    },
    { key: 'submittedAt', label: 'Soumis le', render: (payment) => formatDate(payment.submittedAt) },
    {
      key: 'status',
      label: 'Statut',
      render: (payment) => (
        <Badge tone={payment.status === 'Confirmed' ? 'green' : payment.status === 'Pending' ? 'yellow' : 'red'}>
          {payment.status === 'Confirmed' ? 'Confirmé' : payment.status === 'Rejected' ? 'Refusé' : 'En attente'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Décision',
      render: (payment) => payment.status === 'Pending' ? (
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={() => {
              setRejectionReason('');
              setReviewTarget({ ...payment, decision: 'Confirmed' });
            }}
          >
            <Check size={14} /> Confirmer
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => {
              setRejectionReason('');
              setReviewTarget({ ...payment, decision: 'Rejected' });
            }}
          >
            <X size={14} /> Refuser
          </Button>
        </div>
      ) : (
        <span className="text-xs text-on-surface-variant">
          {payment.reviewedBy ? `Décidé le ${formatDate(payment.reviewedAt)}` : 'Déjà traité'}
        </span>
      ),
    },
  ];

  const approving = reviewTarget?.decision === 'Confirmed';

  return (
    <section className="space-y-4">
      {error && <p role="alert" className="rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}
      {success && <p role="status" className="rounded-xl bg-secondary/10 px-4 py-3 text-sm text-secondary">{success}</p>}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-headline text-lg font-semibold">Demandes de paiement</h2>
          <p className="text-sm text-on-surface-variant">
            {pendingCount} demande{pendingCount === 1 ? '' : 's'} en attente de vérification
          </p>
        </div>
        <Button variant="outline" onClick={() => setRefreshVersion((value) => value + 1)}>
          <RefreshCw size={15} /> Actualiser
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
        <SearchBox value={search} onChange={setSearch} placeholder="Référence, gérant ou établissement…" />
        <label className="flex items-center rounded-xl border border-outline-variant/70 bg-white px-3">
          <span className="sr-only">Filtrer les paiements</span>
          <select
            aria-label="Filtrer les paiements"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="w-full bg-transparent py-2.5 text-sm outline-none"
          >
            <option value="">Tous les statuts</option>
            <option value="Pending">En attente</option>
            <option value="Confirmed">Confirmés</option>
            <option value="Rejected">Refusés</option>
          </select>
        </label>
      </div>
      {isLoading
        ? <p role="status" className="py-8 text-center text-sm text-on-surface-variant">Chargement des paiements…</p>
        : <DataTable columns={columns} rows={payments} emptyMessage="Aucune demande de paiement ne correspond à ces critères." />}

      <Modal
        open={Boolean(reviewTarget)}
        onClose={() => !busyId && setReviewTarget(null)}
        title={approving ? 'Confirmer le paiement' : 'Refuser le paiement'}
      >
        {reviewTarget && (
          <form
            onSubmit={(event) => reviewPayment(reviewTarget.decision, event)}
            className="space-y-4"
          >
            <p className="text-sm leading-6 text-on-surface-variant">
              {approving
                ? `Confirmez-vous le paiement de ${priceText(reviewTarget.offerSnapshot?.priceTnd)} pour ${relatedName(reviewTarget.establishmentId, ['name'])} ? L’abonnement lié sera activé après confirmation.`
                : 'Le refus ne donnera aucun accès à l’abonnement. Indiquez obligatoirement le motif communiqué au gérant.'}
            </p>
            {!approving && (
              <label className="grid gap-1.5 text-sm font-medium">
                Motif du refus
                <textarea
                  required
                  maxLength={2000}
                  rows={4}
                  value={rejectionReason}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
                />
              </label>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" disabled={Boolean(busyId)} onClick={() => setReviewTarget(null)}>
                Annuler
              </Button>
              <Button
                type="submit"
                variant={approving ? 'primary' : 'danger'}
                disabled={Boolean(busyId) || (!approving && !rejectionReason.trim())}
              >
                {busyId ? 'Traitement…' : approving ? 'Confirmer le paiement' : 'Refuser la demande'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </section>
  );
}
