import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, CreditCard, Minus, RefreshCw, RotateCw, X } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { apiRequest } from '../../services/apiClient.js';
import { getAccessToken } from '../auth/authStorage.js';

function idOf(value) {
  if (typeof value === 'string') return value;
  return value?.id ?? value?._id ?? '';
}

function amountOf(value) {
  return typeof value === 'string' ? value : value?.$numberDecimal || '';
}

function priceText(value) {
  const amount = amountOf(value);
  return amount ? `${amount.replace('.', ',')} TND` : 'Prix historique indisponible';
}

function monthlyPriceText(plan) {
  const amount = Number.parseFloat(amountOf(plan.price));
  if (!Number.isFinite(amount) || !plan.durationInMonths || plan.durationInMonths <= 1) return '';
  return `soit ${(amount / plan.durationInMonths).toFixed(3).replace('.', ',')} TND / mois`;
}

function durationText(months) {
  if (!months) return '—';
  return months === 12 ? '12 mois (1 an)' : `${months} mois`;
}

function formatDate(value) {
  if (!value) return 'Non renseignée';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Non renseignée'
    : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(date);
}

function statusLabel(status) {
  return {
    Active: 'Actif',
    Pending: 'En attente de paiement',
    Suspended: 'Suspendu',
    Expired: 'Expiré',
    Cancelled: 'Annulé',
  }[status] ?? status ?? 'Inconnu';
}

function statusTone(status) {
  if (status === 'Active' || status === 'Confirmed') return 'green';
  if (status === 'Pending') return 'yellow';
  if (status === 'Rejected' || status === 'Cancelled' || status === 'Expired') return 'red';
  return 'gray';
}

function paymentForSubscription(payments, subscription) {
  const subscriptionId = idOf(subscription);
  return payments.find((payment) => idOf(payment.subscriptionId) === subscriptionId
    && payment.status === 'Pending');
}

export default function ManagerSubscriptionPage() {
  const [establishments, setEstablishments] = useState([]);
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyKey, setBusyKey] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [establishmentId, setEstablishmentId] = useState('');
  const [planId, setPlanId] = useState('');
  const [renewalPlanIds, setRenewalPlanIds] = useState({});
  const [paymentForms, setPaymentForms] = useState({});
  const confirmationRef = useRef(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const token = getAccessToken();
      const [
        establishmentResponse,
        planResponse,
        subscriptionResponse,
        paymentResponse,
        methodResponse,
      ] = await Promise.all([
        apiRequest('/establishments', { token }),
        apiRequest('/subscription-plans/available', { token }),
        apiRequest('/subscriptions/mine', { token }),
        apiRequest('/payments/mine', { token }),
        apiRequest('/payment-methods/available', { token }),
      ]);
      if (!Array.isArray(establishmentResponse.data)
        || !Array.isArray(planResponse.data)
        || !Array.isArray(subscriptionResponse.data)
        || !Array.isArray(paymentResponse.data)
        || !Array.isArray(methodResponse.data)) {
        throw new Error('Les informations d’abonnement reçues du serveur sont invalides.');
      }
      setEstablishments(establishmentResponse.data);
      setPlans(planResponse.data);
      setSubscriptions(subscriptionResponse.data);
      setPayments(paymentResponse.data);
      setPaymentMethods(methodResponse.data);
    } catch (requestError) {
      setError(requestError.message || 'Impossible de charger votre espace abonnement.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData, refreshVersion]);

  const blockedEstablishmentIds = useMemo(() => new Set(
    subscriptions
      .filter((subscription) => ['Active', 'Suspended', 'Pending'].includes(subscription.status))
      .map((subscription) => idOf(subscription.establishmentId)),
  ), [subscriptions]);

  const availableEstablishments = useMemo(
    () => establishments.filter((establishment) => !blockedEstablishmentIds.has(idOf(establishment))),
    [establishments, blockedEstablishmentIds],
  );

  // Garde l'établissement sélectionné valide (et pré-sélectionne le premier disponible).
  useEffect(() => {
    if (!availableEstablishments.some((item) => idOf(item) === establishmentId)) {
      setEstablishmentId(idOf(availableEstablishments[0]));
    }
  }, [availableEstablishments, establishmentId]);

  // Si l'offre choisie disparaît (archivée), on ferme la confirmation.
  useEffect(() => {
    if (planId && !plans.some((plan) => idOf(plan) === planId)) setPlanId('');
  }, [plans, planId]);

  // Fait défiler jusqu'au bloc de confirmation quand une offre est choisie.
  useEffect(() => {
    if (planId) confirmationRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [planId]);

  const selectedPlan = plans.find((plan) => idOf(plan) === planId);

  const comparisonFeatures = useMemo(() => {
    const seen = new Set();
    plans.forEach((plan) => (plan.features ?? []).forEach((feature) => {
      if (feature?.trim()) seen.add(feature.trim());
    }));
    return [...seen];
  }, [plans]);

  const selectedMethod = (subscription) => {
    const form = paymentForms[idOf(subscription)] ?? {};
    return paymentMethods.find((method) => idOf(method) === form.paymentMethodId)
      ?? paymentMethods[0];
  };

  function choosePlan(plan) {
    setError('');
    setSuccess('');
    setPlanId(idOf(plan));
  }

  async function createSubscription(event) {
    event.preventDefault();
    if (!establishmentId || !planId) return;
    setBusyKey('create');
    setError('');
    setSuccess('');
    try {
      await apiRequest('/subscriptions/mine', {
        method: 'POST',
        token: getAccessToken(),
        body: { establishmentId, planId },
      });
      setPlanId('');
      setSuccess('Demande de souscription créée. Elle apparaît dans « Vos abonnements » et ne sera active qu’après confirmation du paiement.');
      await loadData();
    } catch (requestError) {
      setError(requestError.message || 'Impossible de créer la demande de souscription.');
    } finally {
      setBusyKey('');
    }
  }

  async function requestRenewal(subscription) {
    const id = idOf(subscription);
    const selectedPlanId = renewalPlanIds[id] || idOf(subscription.planId);
    if (!selectedPlanId) {
      setError('Choisissez une offre active pour le renouvellement.');
      return;
    }
    setBusyKey(`renewal-${id}`);
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/subscriptions/mine/${id}/renewals`, {
        method: 'POST',
        token: getAccessToken(),
        body: { planId: selectedPlanId },
      });
      setSuccess('Demande de renouvellement créée. La période commencera après confirmation du paiement.');
      await loadData();
    } catch (requestError) {
      setError(requestError.message || 'Impossible de demander le renouvellement.');
    } finally {
      setBusyKey('');
    }
  }

  async function submitPayment(subscription) {
    const id = idOf(subscription);
    const form = paymentForms[id] ?? {};
    const paymentMethodId = form.paymentMethodId || idOf(selectedMethod(subscription));
    if (!paymentMethodId || !form.transactionReference?.trim()) {
      setError('Choisissez un moyen de paiement et indiquez la référence de transaction.');
      return;
    }
    setBusyKey(`payment-${id}`);
    setError('');
    setSuccess('');
    try {
      await apiRequest(`/payments/subscriptions/${id}`, {
        method: 'POST',
        token: getAccessToken(),
        body: {
          paymentMethodId,
          transactionReference: form.transactionReference.trim(),
        },
      });
      setSuccess('Demande de confirmation envoyée. Votre abonnement reste en attente de vérification Admin.');
      setPaymentForms((current) => ({
        ...current,
        [id]: { ...current[id], transactionReference: '' },
      }));
      await loadData();
    } catch (requestError) {
      setError(requestError.message || 'Impossible de soumettre la demande de paiement.');
    } finally {
      setBusyKey('');
    }
  }

  function updatePaymentForm(subscription, field, value) {
    const id = idOf(subscription);
    setPaymentForms((current) => ({
      ...current,
      [id]: { ...current[id], [field]: value },
    }));
  }

  const canChoose = availableEstablishments.length > 0;

  return (
    <>
      <PageHeader
        eyebrow="Espace gérant"
        title="Abonnement et paiements"
        description="Comparez les offres, choisissez celle de votre établissement et suivez la validation de vos paiements manuels."
        action={(
          <Button variant="outline" onClick={() => setRefreshVersion((value) => value + 1)} disabled={isLoading}>
            <RefreshCw size={15} /> Actualiser
          </Button>
        )}
      />
      {error && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}
      {success && <p role="status" className="mb-4 rounded-xl bg-secondary/10 px-4 py-3 text-sm text-secondary">{success}</p>}

      {isLoading
        ? <p role="status" className="py-10 text-center text-sm text-on-surface-variant">Chargement de vos abonnements…</p>
        : (
          <div className="space-y-8">
            {/* 1. Offres disponibles */}
            <section aria-labelledby="offres-title">
              <div className="mb-3">
                <h2 id="offres-title" className="font-headline text-lg font-semibold">Nos offres</h2>
                <p className="text-sm text-on-surface-variant">
                  Le prix est celui de l’offre enregistrée. L’accès n’est activé qu’après validation du paiement.
                </p>
              </div>

              {establishments.length === 0 && (
                <Card className="mb-4 p-5">
                  <p className="text-sm text-on-surface-variant">Aucun établissement n’est associé à votre compte.</p>
                </Card>
              )}
              {establishments.length > 0 && !canChoose && (
                <p className="mb-4 rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">
                  Tous vos établissements ont déjà un abonnement actif, suspendu ou en attente. Utilisez le renouvellement ci-dessous.
                </p>
              )}

              {plans.length === 0
                ? <Card className="p-5 text-sm text-on-surface-variant">Aucune offre n’est disponible pour le moment.</Card>
                : (
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {plans.map((plan) => {
                      const pid = idOf(plan);
                      const isSelected = pid === planId;
                      const monthly = monthlyPriceText(plan);
                      return (
                        <Card
                          key={pid}
                          className={`flex flex-col p-5 ${isSelected ? 'ring-2 ring-primary' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-headline text-xl font-semibold">{plan.name}</h3>
                            {isSelected && <Badge tone="green">Sélectionnée</Badge>}
                          </div>
                          {plan.description && (
                            <p className="mt-1 text-sm text-on-surface-variant">{plan.description}</p>
                          )}

                          <p className="mt-4 font-headline text-3xl font-bold">{priceText(plan.price)}</p>
                          <p className="text-sm text-on-surface-variant">
                            pour {durationText(plan.durationInMonths)}
                            {monthly && ` · ${monthly}`}
                          </p>

                          <ul className="mt-4 flex-1 space-y-2 border-t border-outline-variant/50 pt-4 text-sm">
                            {(plan.features ?? []).length === 0
                              ? <li className="text-on-surface-variant">Aucune fonctionnalité détaillée.</li>
                              : plan.features.map((feature) => (
                                <li key={feature} className="flex items-start gap-2">
                                  <Check size={16} className="mt-0.5 shrink-0 text-secondary" aria-hidden="true" />
                                  <span>{feature}</span>
                                </li>
                              ))}
                          </ul>

                          <Button
                            className="mt-5 w-full justify-center"
                            variant={isSelected ? 'outline' : undefined}
                            onClick={() => choosePlan(plan)}
                            disabled={!canChoose || isSelected}
                          >
                            {isSelected ? 'Offre choisie' : 'Choisir cette offre'}
                          </Button>
                        </Card>
                      );
                    })}
                  </div>
                )}
            </section>

           

            {/* 3. Confirmation de la demande */}
            {selectedPlan && canChoose && (
              <section ref={confirmationRef} aria-labelledby="confirmation-title">
                <Card className="p-5 ring-2 ring-primary/30">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 id="confirmation-title" className="font-headline text-lg font-semibold">Confirmer votre demande</h2>
                      <p className="mt-1 text-sm text-on-surface-variant">
                        Vous avez choisi l’offre <strong>{selectedPlan.name}</strong> :{' '}
                        {priceText(selectedPlan.price)} pour {durationText(selectedPlan.durationInMonths)}.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPlanId('')}
                      className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container-low"
                      aria-label="Annuler le choix de l’offre"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <form onSubmit={createSubscription} className="mt-4 grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
                    <label className="grid gap-1.5 text-sm font-medium">
                      Établissement concerné
                      <select
                        required
                        value={establishmentId}
                        onChange={(event) => setEstablishmentId(event.target.value)}
                        className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
                      >
                        {availableEstablishments.map((establishment) => (
                          <option key={idOf(establishment)} value={idOf(establishment)}>
                            {establishment.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="flex gap-2">
                      <Button type="button" variant="outline" onClick={() => setPlanId('')}>
                        Annuler
                      </Button>
                      <Button type="submit" disabled={busyKey === 'create' || !establishmentId || !planId}>
                        {busyKey === 'create' ? 'Envoi…' : 'Confirmer la demande'}
                      </Button>
                    </div>
                  </form>
                </Card>
              </section>
            )}

            {/* 4. Vos abonnements */}
            <section>
              <div className="mb-3">
                <h2 className="font-headline text-lg font-semibold">Vos abonnements</h2>
                <p className="text-sm text-on-surface-variant">Les anciennes périodes et décisions restent consultables.</p>
              </div>
              {subscriptions.length === 0
                ? <Card className="p-5 text-sm text-on-surface-variant">Aucun abonnement enregistré.</Card>
                : <div className="grid gap-4 xl:grid-cols-2">
                  {subscriptions.map((subscription) => {
                    const id = idOf(subscription);
                    const payment = paymentForSubscription(payments, subscription);
                    const snapshot = subscription.planSnapshot;
                    const planName = snapshot?.name || subscription.planId?.name || 'Offre historique';
                    const canRenew = ['Active', 'Expired'].includes(subscription.status);
                    const method = selectedMethod(subscription);
                    return (
                      <Card key={id} className="p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-headline text-lg font-semibold">
                              {subscription.establishmentId?.name || 'Établissement'}
                            </h3>
                            <p className="mt-1 text-sm text-on-surface-variant">{planName}</p>
                          </div>
                          <Badge tone={statusTone(subscription.status)}>{statusLabel(subscription.status)}</Badge>
                        </div>
                        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                          <div><dt className="text-xs text-on-surface-variant">Prix du snapshot</dt><dd className="mt-1 font-semibold">{priceText(snapshot?.priceTnd)}</dd></div>
                          <div><dt className="text-xs text-on-surface-variant">Durée</dt><dd className="mt-1 font-semibold">{snapshot?.durationInMonths ?? '—'} mois</dd></div>
                          <div><dt className="text-xs text-on-surface-variant">Début</dt><dd className="mt-1 font-semibold">{formatDate(subscription.startDate)}</dd></div>
                          <div><dt className="text-xs text-on-surface-variant">Expiration</dt><dd className="mt-1 font-semibold">{formatDate(subscription.endDate)}</dd></div>
                        </dl>

                        {subscription.status === 'Pending' && !payment && (
                          <div className="mt-5 border-t border-outline-variant/50 pt-4">
                            <h4 className="font-semibold">Soumettre une preuve de paiement</h4>
                            {paymentMethods.length === 0
                              ? <p className="mt-2 text-sm text-on-surface-variant">Aucun moyen de paiement actif n’est configuré. Contactez l’Administrateur.</p>
                              : (
                                <div className="mt-3 space-y-3">
                                  <label className="grid gap-1.5 text-sm font-medium">
                                    Moyen de paiement
                                    <select
                                      value={paymentForms[id]?.paymentMethodId || idOf(method)}
                                      onChange={(event) => updatePaymentForm(subscription, 'paymentMethodId', event.target.value)}
                                      className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
                                    >
                                      {paymentMethods.map((item) => (
                                        <option key={idOf(item)} value={idOf(item)}>{item.name}</option>
                                      ))}
                                    </select>
                                  </label>
                                  {method && (
                                    <div className="rounded-xl bg-surface-container-low p-3 text-sm">
                                      <p className="font-semibold">{method.name} · {priceText(snapshot?.priceTnd)}</p>
                                      <p className="mt-1 whitespace-pre-line text-on-surface-variant">{method.instructions}</p>
                                    </div>
                                  )}
                                  <label className="grid gap-1.5 text-sm font-medium">
                                    Référence de transaction
                                    <input
                                      required
                                      maxLength={160}
                                      value={paymentForms[id]?.transactionReference || ''}
                                      onChange={(event) => updatePaymentForm(subscription, 'transactionReference', event.target.value)}
                                      className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
                                    />
                                  </label>
                                  <Button
                                    onClick={() => submitPayment(subscription)}
                                    disabled={busyKey === `payment-${id}` || !method}
                                  >
                                    <CreditCard size={15} />
                                    {busyKey === `payment-${id}` ? 'Envoi…' : 'Envoyer pour vérification'}
                                  </Button>
                                </div>
                              )}
                          </div>
                        )}

                        {payment && (
                          <div className="mt-5 rounded-xl bg-amber-500/10 p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-semibold">Paiement en attente de validation</p>
                              <Badge tone="yellow">Réf. {payment.transactionReference}</Badge>
                            </div>
                            <p className="mt-1 text-xs text-on-surface-variant">
                              Soumis le {formatDate(payment.submittedAt)} · {payment.paymentMethodSnapshot?.name}
                            </p>
                          </div>
                        )}

                        {canRenew && plans.length > 0 && (
                          <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-outline-variant/50 pt-4">
                            <label className="grid min-w-48 flex-1 gap-1.5 text-sm font-medium">
                              Offre de renouvellement
                              <select
                                value={renewalPlanIds[id] || idOf(subscription.planId)}
                                onChange={(event) => setRenewalPlanIds((current) => ({
                                  ...current,
                                  [id]: event.target.value,
                                }))}
                                className="rounded-xl border border-outline-variant/70 bg-white px-3 py-2.5"
                              >
                                {plans.map((plan) => (
                                  <option key={idOf(plan)} value={idOf(plan)}>
                                    {plan.name} · {priceText(plan.price)} · {plan.durationInMonths} mois
                                  </option>
                                ))}
                              </select>
                            </label>
                            <Button
                              variant="outline"
                              onClick={() => requestRenewal(subscription)}
                              disabled={busyKey === `renewal-${id}`}
                            >
                              <RotateCw size={15} />
                              {busyKey === `renewal-${id}` ? 'Envoi…' : 'Demander le renouvellement'}
                            </Button>
                          </div>
                        )}

                        {subscription.status === 'Pending' && payment && (
                          <p className="mt-4 text-xs text-on-surface-variant">
                            L’accès reste désactivé jusqu’à la confirmation du paiement par l’Administrateur.
                          </p>
                        )}
                      </Card>
                    );
                  })}
                </div>}
            </section>

            <section>
              <h2 className="mb-3 font-headline text-lg font-semibold">Historique des paiements</h2>
              {payments.length === 0
                ? <Card className="p-5 text-sm text-on-surface-variant">Aucun paiement soumis.</Card>
                : <div className="space-y-3">
                  {payments.map((payment) => (
                    <Card key={idOf(payment)} className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div>
                        <p className="font-semibold">
                          {payment.offerSnapshot?.name || 'Offre historique'} · {priceText(payment.offerSnapshot?.priceTnd)}
                        </p>
                        <p className="mt-1 text-xs text-on-surface-variant">
                          {payment.paymentMethodSnapshot?.name} · Réf. {payment.transactionReference} · {formatDate(payment.submittedAt)}
                        </p>
                        {payment.status === 'Rejected' && payment.rejectionReason && (
                          <p className="mt-2 text-sm text-error">Motif : {payment.rejectionReason}</p>
                        )}
                        {payment.reviewedAt && (
                          <p className="mt-1 text-xs text-on-surface-variant">
                            Décision Admin : {formatDate(payment.reviewedAt)}
                          </p>
                        )}
                      </div>
                      <Badge tone={statusTone(payment.status)}>
                        {payment.status === 'Confirmed' ? 'Confirmé' : payment.status === 'Rejected' ? 'Refusé' : 'En attente'}
                      </Badge>
                    </Card>
                  ))}
                </div>}
            </section>
          </div>
        )}
    </>
  );
}