'use client';

import { displayPrice } from '@/lib/published-format';
import { useMemo, useState } from 'react';
import styles from './storefront-cart.module.css';

type Product = { name: string; price: string; details: string; image?: string; stock?: number };
type Props = { food?: boolean; siteSlug: string; siteName: string; products: Product[]; bankName: string; accountName: string; accountNumber: string; instructions: string };
type CartLine = { product: Product; quantity: number };

function amount(value: string) {
  const normalized = value.replace(/,/g, '').match(/\d+(?:\.\d+)?/);
  return normalized ? Number(normalized[0]) : 0;
}

export default function ProductStore({ food, siteSlug, siteName, products, bankName, accountName, accountNumber, instructions }: Props) {
  const w = food ? { add: 'Add to order', view: 'View order', title: 'Your order', empty: 'Your order is empty. Add an item to get started.' } : { add: 'Add to cart', view: 'View cart', title: 'Your cart', empty: 'Your cart is empty. Add a product to get started.' };
  const [cart, setCart] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [order, setOrder] = useState('');
  const total = useMemo(() => cart.reduce((sum, line) => sum + amount(line.product.price) * line.quantity, 0), [cart]);
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);

  function add(product: Product) {
    setCart((current) => {
      const existing = current.find((line) => line.product.name === product.name && line.product.price === product.price);
      if (existing) return current.map((line) => line === existing ? { ...line, quantity: Math.min(product.stock ?? 99, line.quantity + 1) } : line);
      return [...current, { product, quantity: 1 }];
    });
    setMessage(''); setOrder('');
  }

  function setQuantity(product: Product, quantity: number) {
    setCart((current) => quantity <= 0 ? current.filter((line) => line.product !== product) : current.map((line) => line.product === product ? { ...line, quantity: Math.min(product.stock ?? 99, quantity) } : line));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage('');
    const form = new FormData(event.currentTarget);
    form.set('siteSlug', siteSlug);
    form.set('items', JSON.stringify(cart.map(({ product, quantity }) => ({ product: product.name, price: product.price, quantity }))));
    try {
      const response = await fetch('/api/store/checkout', { method: 'POST', body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not submit order.');
      setOrder(data.orderId); setMessage('Order and payment screenshot received. The vendor will confirm payment.'); setCart([]);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not submit order.'); }
    finally { setBusy(false); }
  }

  return <>
    <div className={styles.grid}>
      {products.map((product, index) => <article className={styles.card} key={product.name + index}>
        {product.image ? <img className={styles.image} src={product.image} alt={product.name} loading="lazy" /> : <div className={styles.imageFallback} aria-label="Product photo coming soon">Photo coming soon</div>}
        <div className={styles.cardBody}><h3>{product.name}</h3><strong>{displayPrice(product.price)}</strong><p>{product.details}</p>
          {product.stock !== undefined && <small className={styles.stock}>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</small>}
          <button type="button" className={styles.addButton} disabled={product.stock !== undefined && product.stock <= 0} onClick={() => add(product)}>{product.stock !== undefined && product.stock <= 0 ? 'Out of stock' : w.add}</button>
        </div>
      </article>)}
    </div>
    {count > 0 && <button type="button" className={styles.cartButton} onClick={() => setOpen(true)}>{w.view} <span>{count}</span><em>₦{total.toLocaleString('en-NG')}</em></button>}
    {open && <div className={styles.overlay} onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setOpen(false); }}>
      <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <button type="button" className={styles.close} onClick={() => setOpen(false)} aria-label={food ? "Close order" : "Close cart"}>×</button>
        <p className={styles.eyebrow}>{siteName}</p><h2 id="cart-title">{w.title}</h2>
        {!cart.length && !order && <p>{w.empty}</p>}
        {cart.map(({ product, quantity }) => <div className={styles.line} key={product.name}><div><b>{product.name}</b><span>{displayPrice(product.price)}</span></div><label>Qty<input aria-label={'Quantity for ' + product.name} type="number" min="0" max={product.stock ?? 99} value={quantity} onChange={(event) => setQuantity(product, Number(event.target.value))} /></label></div>)}
        {cart.length > 0 && <p className={styles.total}>Subtotal <strong>₦{total.toLocaleString('en-NG')}</strong></p>}
        {order ? <p className={styles.success}>{message}<br />Order reference: {order}</p> : cart.length > 0 && <>
          {!bankName || !accountNumber ? <p className={styles.note}>The store has not configured bank transfer checkout yet. Contact the store to order.</p> : <><div className={styles.bank}><b>Transfer payment to</b><p>{bankName}</p><p>{accountName}</p><strong>{accountNumber}</strong>{instructions && <small>{instructions}</small>}</div>
            <form className={styles.form} onSubmit={submit}><label>Your name<input name="customerName" required maxLength={120} /></label><label>Email address<input name="customerEmail" type="email" required maxLength={254} /></label><label>Payment screenshot<input name="proof" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required /></label><small>JPG, PNG, WebP or PDF, up to 5 MB.</small><button className={styles.checkout} disabled={busy}>{busy ? 'Submitting…' : 'Checkout and submit payment proof'}</button></form></>}
        </>}
        {message && !order && <p className={styles.error} role="alert">{message}</p>}
      </section>
    </div>}
  </>;
}
