import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Minus, Plus, RefreshCw, ShoppingBag, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { apiRequest } from '../../services/apiClient.js';

function idOf(record) {
  if (typeof record === 'string') return record;
  return record?.id ?? record?._id ?? '';
}


function formatPrice(value) {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  const amount = typeof value === 'object'
    ? value.$numberDecimal ?? value.toString()
    : value;

  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount)) return '—';

  return `${new Intl.NumberFormat('fr-TN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 3,
  }).format(numericAmount)} TND`;
}


export default function CustomerMenuPage() {
  const { slug, tableId } = useParams();
  const [menu, setMenu] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderSent, setOrderSent] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const requestSequence = useRef(0);

  const loadMenu = useCallback(async () => {
    const requestId = ++requestSequence.current;
    setIsLoading(true);
    setError('');
    try {
      const { data } = await apiRequest(
        `/public/establishments/${encodeURIComponent(slug)}/tables/${encodeURIComponent(tableId)}/menu`,
      );
      if (!data?.establishment || !data?.table
        || !Array.isArray(data.categories) || !Array.isArray(data.products)) {
        throw new Error('Le menu reçu du serveur est incomplet.');
      }
      if (requestId !== requestSequence.current) return;
      const categories = data.categories.map((category) => ({
        ...category,
        id: idOf(category),
      }));
      const products = data.products.map((product) => ({
        ...product,
        id: idOf(product),
        categoryId: idOf(product.categoryId),
        price: typeof product.price === 'string'
          ? product.price
          : product.price?.$numberDecimal ?? String(product.price ?? ''),
        imageUrl: Array.isArray(product.imageUrl) ? product.imageUrl[0] : product.imageUrl,
      }));
      setMenu({
        establishment: data.establishment,
        table: data.table,
        categories,
        products,
      });
      setCart((items) => items.filter((item) => products.some((product) => product.id === item.product.id)));
      setActiveCategory((current) => (
        current === 'all' || categories.some((category) => category.id === current)
          ? current
          : 'all'
      ));
    } catch (requestError) {
      if (requestId !== requestSequence.current) return;
      setError(requestError.message || 'Impossible de charger ce menu.');
      setMenu(null);
    } finally {
      if (requestId === requestSequence.current) setIsLoading(false);
    }
  }, [slug, tableId]);

  useEffect(() => {
    setMenu(null);
    setCart([]);
    setActiveCategory('all');
    setCartOpen(false);
    setOrderSent(false);
    loadMenu();
    return () => {
      requestSequence.current += 1;
    };
  }, [loadMenu]);

  const categories = useMemo(
    () => [{ id: 'all', name: 'Tous' }, ...(menu?.categories || [])],
    [menu],
  );
  const visibleProducts = (menu?.products || []).filter((product) => (
    product.isAvailable !== false
    && (activeCategory === 'all' || product.categoryId === activeCategory)
  ));
  const quantity = cart.reduce((total, item) => total + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);

  function updateQuantity(product, delta) {
    setCart((items) => {
      const current = items.find((item) => item.product.id === product.id);
      if (!current && delta > 0) return [...items, { product, quantity: 1 }];
      return items
        .map((item) => item.product.id === product.id
          ? { ...item, quantity: item.quantity + delta }
          : item)
        .filter((item) => item.quantity > 0);
    });
  }

  async function submitOrder() {
    if (!cart.length || !menu?.table) return;
    setIsSubmitting(true);
    setError('');
    try {
      await apiRequest('/public/orders', {
        method: 'POST',
        body: {
          tableId: idOf(menu.table),
          items: cart.map(({ product, quantity: itemQuantity }) => ({
            productId: product.id,
            quantity: itemQuantity,
          })),
        },
      });
      setOrderSent(true);
    } catch (requestError) {
      setError(requestError.message || 'Impossible d’envoyer la commande.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface-container-low pb-28">
      <header className="sticky top-0 z-30 border-b border-outline-variant/30 bg-surface/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-7">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-on-surface-variant">
            <ArrowLeft size={16} />
            <span className="font-headline text-lg font-bold text-primary">ChoufMenu</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={loadMenu} disabled={isLoading}>
              <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} /> Actualiser
            </Button>
            {menu?.table && <Badge tone="green">Table {menu.table.tableNumber}</Badge>}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-7 sm:py-9">
        {error && <p role="alert" className="mb-4 rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p>}
        {isLoading && !menu
          ? <p role="status" className="py-12 text-center text-sm text-on-surface-variant">Chargement du menu…</p>
          : menu && (
            <>
              <div className="relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-br from-secondary to-emerald-900 p-6 text-white sm:p-8">
                {menu.establishment.photoUrl && (
                  <img
                    src={menu.establishment.photoUrl}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover opacity-25"
                  />
                )}
                <div className="absolute -right-8 -top-14 h-52 w-52 rounded-full border border-white/15" />
                <div className="relative">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
                    {menu.establishment.type || 'Menu'}
                  </p>
                  <h1 className="mt-2 font-headline text-3xl font-bold sm:text-4xl">{menu.establishment.name}</h1>
                  {menu.establishment.description && (
                    <p className="mt-2 max-w-2xl text-sm text-white/80">{menu.establishment.description}</p>
                  )}
                  {menu.establishment.logoUrl && (
                    <img src={menu.establishment.logoUrl} alt={`Logo ${menu.establishment.name}`} className="mt-4 h-14 w-14 rounded-xl bg-white object-contain p-1" />
                  )}
                </div>
              </div>
              {menu.categories.length > 0 && (
                <div className="sticky top-[65px] z-20 -mx-4 overflow-x-auto bg-surface-container-low px-4 py-2 sm:mx-0 sm:rounded-2xl">
                  <div className="flex w-max gap-2">
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => setActiveCategory(category.id)}
                        className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${category.id === activeCategory ? 'bg-primary text-white' : 'bg-white text-on-surface-variant hover:bg-surface-container'}`}
                      >
                        {category.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {visibleProducts.length
                ? (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {visibleProducts.map((product) => {
                      const count = cart.find((item) => item.product.id === product.id)?.quantity || 0;
                      const categoryName = menu.categories.find((category) => category.id === product.categoryId)?.name;
                      return (
                        <Card key={product.id} className="flex overflow-hidden p-3">
                          {product.imageUrl
                            ? <img src={product.imageUrl} alt={product.name} className="h-28 w-28 shrink-0 rounded-xl object-cover sm:h-32 sm:w-32" loading="lazy" />
                            : <div aria-hidden="true" className="h-28 w-28 shrink-0 rounded-xl bg-surface-container sm:h-32 sm:w-32" />}
                          <div className="flex min-w-0 flex-1 flex-col justify-between px-3 py-1">
                            <div>
                              <h2 className="font-headline text-base font-semibold">{product.name}</h2>
                              <p className="mt-1 text-xs leading-5 text-on-surface-variant">
                                {[categoryName, product.description].filter(Boolean).join(' · ') || ' '}
                              </p>
                            </div>
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span className="font-headline font-bold text-primary">{formatPrice(product.price)}</span>
                              {count
                                ? (
                                  <div className="flex items-center gap-2">
                                    <button type="button" aria-label={`Retirer ${product.name}`} onClick={() => updateQuantity(product, -1)} className="grid h-8 w-8 place-items-center rounded-full bg-surface-container text-primary"><Minus size={15} /></button>
                                    <span className="w-4 text-center text-sm font-bold">{count}</span>
                                    <button type="button" aria-label={`Ajouter ${product.name}`} onClick={() => updateQuantity(product, 1)} className="grid h-8 w-8 place-items-center rounded-full bg-primary text-white"><Plus size={15} /></button>
                                  </div>
                                )
                                : <button type="button" onClick={() => updateQuantity(product, 1)} className="grid h-8 w-8 place-items-center rounded-full bg-primary text-white transition-transform hover:scale-105" aria-label={`Ajouter ${product.name}`}><Plus size={16} /></button>}
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                )
                : <Card className="mt-5 p-8 text-center text-sm text-on-surface-variant">Aucun produit disponible dans cette catégorie.</Card>}
            </>
          )}
        {!isLoading && !menu && !error && (
          <Card className="p-8 text-center text-sm text-on-surface-variant">Ce menu n’est pas disponible.</Card>
        )}
      </main>
      {quantity > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant/30 bg-surface/95 px-4 py-3 backdrop-blur-xl">
          <div className="mx-auto flex max-w-5xl items-center justify-between">
            <span className="text-sm font-semibold">{quantity} article{quantity > 1 ? 's' : ''} · <strong>{formatPrice(total)}</strong></span>
            <Button onClick={() => setCartOpen(true)}><ShoppingBag size={17} />Voir mon panier <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">{quantity}</span></Button>
          </div>
        </div>
      )}
      <Modal
        open={cartOpen}
        onClose={() => {
          if (!isSubmitting) setCartOpen(false);
        }}
        title={orderSent ? 'Commande envoyée !' : 'Votre panier'}
      >
        {orderSent
          ? (
            <div className="py-4 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-secondary-container text-secondary"><ShoppingBag size={24} /></span>
              <p className="mt-4 font-headline text-xl font-semibold">Merci pour votre commande</p>
              <p className="mt-2 text-sm text-on-surface-variant">Elle a été transmise à l’équipe de {menu?.establishment.name}.</p>
              <Button className="mt-6 w-full" onClick={() => { setOrderSent(false); setCartOpen(false); setCart([]); }}>Retour au menu</Button>
            </div>
          )
          : (
            <>
              <div className="space-y-3">
                {cart.map(({ product, quantity: itemQuantity }) => (
                  <div key={product.id} className="flex items-center justify-between gap-3 rounded-xl bg-white p-3">
                    <div>
                      <p className="text-sm font-semibold">{itemQuantity} × {product.name}</p>
                      <p className="mt-1 text-xs text-on-surface-variant">{formatPrice(Number(product.price) * itemQuantity)}</p>
                    </div>
                    <div className="flex gap-1">
                      <button type="button" onClick={() => updateQuantity(product, -1)} aria-label="Retirer un article" className="rounded-lg p-2 text-primary hover:bg-surface-container"><Minus size={15} /></button>
                      <button type="button" onClick={() => updateQuantity(product, 1)} aria-label="Ajouter un article" className="rounded-lg p-2 text-primary hover:bg-surface-container"><Plus size={15} /></button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex justify-between border-t border-outline-variant/40 pt-4 font-semibold"><span>Total estimé</span><span>{formatPrice(total)}</span></div>
              <Button className="mt-5 w-full" onClick={submitOrder} disabled={isSubmitting || !cart.length}>
                {isSubmitting ? <RefreshCw size={16} className="animate-spin" /> : <ShoppingBag size={16} />}
                {isSubmitting ? 'Envoi en cours…' : 'Envoyer la commande'}
              </Button>
              <p className="mt-3 text-center text-xs text-on-surface-variant">Le montant définitif est calculé par le serveur à partir des prix enregistrés.</p>
            </>
          )}
      </Modal>
      {cartOpen && !orderSent && (
        <button className="fixed right-5 top-[calc(50%-2rem)] z-[75] rounded-full bg-white p-2 text-on-surface-variant shadow-lg sm:hidden" onClick={() => setCartOpen(false)} aria-label="Fermer">
          <X size={15} />
        </button>
      )}
    </div>
  );
}
