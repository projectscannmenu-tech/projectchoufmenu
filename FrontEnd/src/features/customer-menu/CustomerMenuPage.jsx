import { useMemo, useState } from 'react';
import { ArrowLeft, Minus, Plus, ShoppingBag, Star, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { categoriesSeed, formatPrice, productsSeed, restaurant } from '../../data/mockData.js';

export default function CustomerMenuPage() {
  const { tableId } = useParams();
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [orderSent, setOrderSent] = useState(false);
  const categories = ['Tous', ...categoriesSeed.map((category) => category.name)];
  const visibleProducts = useMemo(() => productsSeed.filter((product) => product.available && (activeCategory === 'Tous' || product.category === activeCategory)), [activeCategory]);
  const quantity = cart.reduce((total, item) => total + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  function updateQuantity(product, delta) {
    setCart((items) => {
      const current = items.find((item) => item.product.id === product.id);
      if (!current && delta > 0) return [...items, { product, quantity: 1 }];
      return items.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + delta } : item).filter((item) => item.quantity > 0);
    });
  }

  return (
    <div className="min-h-screen bg-surface-container-low pb-28">
      <header className="sticky top-0 z-30 border-b border-outline-variant/30 bg-surface/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-7">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-on-surface-variant"><ArrowLeft size={16} /><span className="font-headline text-lg font-bold text-primary">ChoufMenu</span></Link>
          <Badge tone="green">Table {tableId?.replace(/\D/g, '') || '08'}</Badge>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-7 sm:py-9">
        <div className="relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-br from-secondary to-emerald-900 p-6 text-white sm:p-8">
          <div className="absolute -right-8 -top-14 h-52 w-52 rounded-full border border-white/15" />
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/75">{restaurant.category}</p>
          <h1 className="mt-2 font-headline text-3xl font-bold sm:text-4xl">{restaurant.name}</h1>
          <p className="mt-2 text-sm text-white/80">Les saveurs de chez nous, préparées avec amour.</p>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-white/80"><Star size={14} fill="currentColor" className="text-amber-300" />4.8 <span>·</span><span>15–25 min</span><span>·</span><span>Ouvert maintenant</span></div>
        </div>
        <div className="sticky top-[65px] z-20 -mx-4 overflow-x-auto bg-surface-container-low px-4 py-2 sm:mx-0 sm:rounded-2xl">
          <div className="flex w-max gap-2">{categories.map((category) => <button key={category} onClick={() => setActiveCategory(category)} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${category === activeCategory ? 'bg-primary text-white' : 'bg-white text-on-surface-variant hover:bg-surface-container'}`}>{category}</button>)}</div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {visibleProducts.map((product) => {
            const count = cart.find((item) => item.product.id === product.id)?.quantity || 0;
            return <Card key={product.id} className="flex overflow-hidden p-3">
              <img src={product.image} alt={product.name} className="h-28 w-28 shrink-0 rounded-xl object-cover sm:h-32 sm:w-32" />
              <div className="flex min-w-0 flex-1 flex-col justify-between px-3 py-1">
                <div><h2 className="font-headline text-base font-semibold">{product.name}</h2><p className="mt-1 text-xs leading-5 text-on-surface-variant">{product.category} · Fait maison, produits frais</p></div>
                <div className="mt-2 flex items-center justify-between gap-2"><span className="font-headline font-bold text-primary">{formatPrice(product.price)}</span>{count ? <div className="flex items-center gap-2"><button aria-label={`Retirer ${product.name}`} onClick={() => updateQuantity(product, -1)} className="grid h-8 w-8 place-items-center rounded-full bg-surface-container text-primary"><Minus size={15} /></button><span className="w-4 text-center text-sm font-bold">{count}</span><button aria-label={`Ajouter ${product.name}`} onClick={() => updateQuantity(product, 1)} className="grid h-8 w-8 place-items-center rounded-full bg-primary text-white"><Plus size={15} /></button></div> : <button onClick={() => updateQuantity(product, 1)} className="grid h-8 w-8 place-items-center rounded-full bg-primary text-white transition-transform hover:scale-105" aria-label={`Ajouter ${product.name}`}><Plus size={16} /></button>}</div>
              </div>
            </Card>;
          })}
        </div>
      </main>
      {quantity > 0 && <div className="fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant/30 bg-surface/95 px-4 py-3 backdrop-blur-xl"><div className="mx-auto flex max-w-5xl items-center justify-between"><span className="text-sm font-semibold">{quantity} article{quantity > 1 ? 's' : ''} · <strong>{formatPrice(total)}</strong></span><Button onClick={() => setCartOpen(true)}><ShoppingBag size={17} />Voir mon panier <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">{quantity}</span></Button></div></div>}
      <Modal open={cartOpen} onClose={() => setCartOpen(false)} title={orderSent ? 'Commande envoyée !' : 'Votre panier'}>
        {orderSent ? <div className="py-4 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-secondary-container text-secondary"><ShoppingBag size={24} /></span><p className="mt-4 font-headline text-xl font-semibold">Merci pour votre commande</p><p className="mt-2 text-sm text-on-surface-variant">Elle a été envoyée à l’équipe de {restaurant.name}.</p><Button className="mt-6 w-full" onClick={() => { setOrderSent(false); setCartOpen(false); setCart([]); }}>Retour au menu</Button></div> : <>
          <div className="space-y-3">{cart.map(({ product, quantity: itemQuantity }) => <div key={product.id} className="flex items-center justify-between gap-3 rounded-xl bg-white p-3"><div><p className="text-sm font-semibold">{itemQuantity} × {product.name}</p><p className="mt-1 text-xs text-on-surface-variant">{formatPrice(product.price * itemQuantity)}</p></div><div className="flex gap-1"><button onClick={() => updateQuantity(product, -1)} aria-label="Retirer un article" className="rounded-lg p-2 text-primary hover:bg-surface-container"><Minus size={15} /></button><button onClick={() => updateQuantity(product, 1)} aria-label="Ajouter un article" className="rounded-lg p-2 text-primary hover:bg-surface-container"><Plus size={15} /></button></div></div>)}</div>
          <div className="mt-5 flex justify-between border-t border-outline-variant/40 pt-4 font-semibold"><span>Total</span><span>{formatPrice(total)}</span></div>
          <Button className="mt-5 w-full" onClick={() => setOrderSent(true)}>Envoyer la commande <ShoppingBag size={16} /></Button>
          <p className="mt-3 text-center text-xs text-on-surface-variant">Démo frontend — aucune commande réelle n’est transmise.</p>
        </>}
      </Modal>
      {cartOpen && <button className="fixed right-5 top-[calc(50%-2rem)] z-[75] rounded-full bg-white p-2 text-on-surface-variant shadow-lg sm:hidden" onClick={() => setCartOpen(false)} aria-label="Fermer"><X size={15} /></button>}
    </div>
  );
}
