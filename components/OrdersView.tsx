'use client';

import { useEffect, useMemo, useState } from 'react';
import ConfirmDialog from './ConfirmDialog';
import PageHeading from './PageHeading';
import Status from './Status';
import { apiRequest, type ApiFailure } from '../lib/api-client';

type OrderProduct = { _id?: string; nom?: string; prix?: number; imageUrl?: string } | string;
type Order = {
  _id: string;
  nomClient: string;
  telephone: string;
  produits: Array<{ produit: OrderProduct; quantite: number }>;
  coutTotal: number;
  statut: 'en cours' | 'validé' | 'terminé';
  surPlace?: boolean;
  livraison?: boolean;
  numeroTable?: string | null;
  createdAt?: string;
  updatedAt?: string;
};
type Product = { _id: string; nom: string; prix: number };
type OrderLine = { productId: string; quantity: number };
const price = (amount: number) => `${Number(amount).toLocaleString('fr-FR')} FCFA`;
const dateLabel = (date?: string) => date ? new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(date)) : '—';

export default function OrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<Order | null>(null);
  const [deleting, setDeleting] = useState<Order | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [orderLines, setOrderLines] = useState<OrderLine[]>([{ productId: '', quantity: 1 }]);
  const [orderType, setOrderType] = useState<'surPlace' | 'livraison'>('surPlace');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [orderData, productData] = await Promise.all([
        apiRequest<Order[]>('/orders'),
        apiRequest<Product[]>('/produits'),
      ]);
      setOrders(orderData);
      setProducts(productData);
    } catch (reason) {
      setError((reason as ApiFailure).message ?? 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { void load(); }, []);

  const visible = useMemo(() => orders.filter(order =>
    (filter === 'all' || order.statut === filter) &&
    `${order._id} ${order.nomClient} ${order.telephone}`.toLowerCase().includes(search.toLowerCase()),
  ), [filter, search, orders]);

  async function changeStatus(order: Order, statut: Order['statut']) {
    try {
      const response = await apiRequest<{ order?: Order }>(`/orders/${order._id}/status`, { method: 'PUT', body: JSON.stringify({ statut }) });
      setOrders(items => items.map(item => item._id === order._id ? (response.order ?? { ...item, statut }) : item));
      setError('');
    } catch (reason) {
      setError((reason as ApiFailure).message ?? 'Mise à jour impossible.');
    }
  }

  async function confirmDeleteOrder() {
    if (!deleting) return;
    setDeletingBusy(true);
    setError('');
    try {
      await apiRequest(`/orders/${deleting._id}`, { method: 'DELETE' });
      setOrders(items => items.filter(item => item._id !== deleting._id));
      setDeleting(null);
    } catch (reason) {
      setError((reason as ApiFailure).message ?? 'Suppression impossible.');
    } finally {
      setDeletingBusy(false);
    }
  }

  function openCreateForm() {
    setOrderLines([{ productId: '', quantity: 1 }]);
    setOrderType('surPlace');
    setCreating(true);
  }

  async function createOrder(form: FormData) {
    const selectedLines = orderLines.filter(line => line.productId && line.quantity > 0);
    const coutTotal = selectedLines.reduce((sum, line) => {
      const product = products.find(item => item._id === line.productId);
      return sum + Number(product?.prix ?? 0) * line.quantity;
    }, 0);
    if (!selectedLines.length || coutTotal <= 0) {
      setError('Ajoutez au moins un produit disponible pour créer la commande.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      const payload = {
        nomClient: String(form.get('nomClient') ?? '').trim(),
        telephone: String(form.get('telephone') ?? '').trim(),
        produits: selectedLines.map(line => ({ produit: line.productId, quantite: line.quantity })),
        coutTotal,
        surPlace: orderType === 'surPlace',
        livraison: orderType === 'livraison',
        numeroTable: orderType === 'surPlace' ? String(form.get('numeroTable') ?? '').trim() : null,
      };
      const created = await apiRequest<Order>('/orders', { method: 'POST', body: JSON.stringify(payload) });
      setOrders(items => [created, ...items]);
      setCreating(false);
    } catch (reason) {
      setError((reason as ApiFailure).message ?? 'Création de la commande impossible.');
    } finally {
      setBusy(false);
    }
  }

  const total = orders.reduce((sum, order) => sum + order.coutTotal, 0);
  const draftTotal = orderLines.reduce((sum, line) => sum + Number(products.find(product => product._id === line.productId)?.prix ?? 0) * line.quantity, 0);

  return <main className="page-wrap">
    <PageHeading title="Commandes" subtitle="Suivez et gérez les commandes de vos clients." action={<div className="heading-actions"><button className="button" onClick={() => void load()}>↻ Actualiser</button><button className="button primary" onClick={openCreateForm}>＋ Créer une commande</button></div>}/>
    <div className="stats-grid"><Mini label="Commandes" value={String(orders.length)} detail="enregistrées dans le backend"/><Mini label="En cours" value={String(orders.filter(order => order.statut === 'en cours').length)} detail="à traiter par l’équipe"/><Mini label="Validées" value={String(orders.filter(order => order.statut === 'validé').length)} detail="en préparation ou prêtes"/><Mini label="Montant total" value={price(total)} detail="sur les commandes chargées"/></div>
    <div className="card page-card">
      <div className="toolbar"><div className="toolbar-left"><label className="search-inline">⌕<input value={search} onChange={event => setSearch(event.target.value)} placeholder="N° de commande ou client"/></label><select className="filter-select" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">Tous les statuts</option><option value="en cours">En cours</option><option value="validé">Validées</option><option value="terminé">Terminées</option></select></div><div className="toolbar-right"><button className="button small" onClick={() => void load()}>Actualiser</button></div></div>
      {error && !creating && <div className="api-error" role="alert">{error}</div>}
      <div className="table-wrap"><table><thead><tr><th>Commande</th><th>Client</th><th>Articles</th><th>Montant</th><th>Statut</th><th>Date</th><th>Actions</th></tr></thead><tbody>{visible.map(order => <tr key={order._id} className="clickable-row" onClick={() => setSelected(order)}><td className="order-id">#{order._id.slice(-6).toUpperCase()}</td><td>{order.nomClient}<div className="muted" style={{ fontSize: 9, marginTop: 3 }}>{order.telephone}</div></td><td>{order.produits.reduce((count, item) => count + item.quantite, 0)} article(s)</td><td>{price(order.coutTotal)}</td><td onClick={event => event.stopPropagation()}><select className="status-select" aria-label={`Statut commande ${order._id}`} value={order.statut} onChange={event => void changeStatus(order, event.target.value as Order['statut'])}><option value="en cours">En cours</option><option value="validé">Validée</option><option value="terminé">Terminée</option></select><Status value={order.statut}/></td><td className="muted">{dateLabel(order.createdAt)}</td><td><div className="row-actions"><button className="button small" onClick={event => { event.stopPropagation(); setSelected(order); }}>Détails</button><button className="button small danger-button" onClick={event => { event.stopPropagation(); setDeleting(order); }}>Supprimer</button></div></td></tr>)}</tbody></table>{loading && <div className="empty-state">Chargement des commandes…</div>}{!loading && !visible.length && <div className="empty-state">{error ? 'Les commandes ne sont pas disponibles.' : 'Aucune commande trouvée.'}</div>}</div>
      <div className="table-footer"><span>{visible.length} commande(s) affichée(s) · statuts API : en cours, validé, terminé</span><button className="button small" onClick={() => void load()}>Actualiser</button></div>
    </div>

    {creating && <div className="modal-backdrop"><form className="modal order-modal" onSubmit={event => { event.preventDefault(); void createOrder(new FormData(event.currentTarget)); }}>
      <button type="button" className="modal-close" onClick={() => setCreating(false)}>×</button>
      <h2>Créer une commande</h2><p>La commande sera ajoutée à votre backend Snacky avec le statut « en cours ».</p>
      {error && <div className="api-error" role="alert">{error}</div>}
      <div className="modal-row"><label className="field"><span>Nom du client</span><input name="nomClient" required placeholder="Ex. Aminata Diallo"/></label><label className="field"><span>Téléphone</span><input name="telephone" type="tel" required placeholder="+225 07 00 00 00 00"/></label></div>
      <div className="modal-row"><label className="field"><span>Type de commande</span><select value={orderType} onChange={event => setOrderType(event.target.value as 'surPlace'|'livraison')}><option value="surPlace">Sur place</option><option value="livraison">Livraison</option></select></label>{orderType === 'surPlace' && <label className="field"><span>Numéro de table (facultatif)</span><input name="numeroTable" placeholder="Ex. T05"/></label>}</div>
      <div className="order-lines-heading"><strong>Produits commandés</strong><button type="button" className="button small soft" onClick={() => setOrderLines(lines => [...lines, { productId: '', quantity: 1 }])} disabled={!products.length}>＋ Ajouter un produit</button></div>
      {!products.length ? <div className="empty-state compact">Aucun produit disponible. Ajoutez d’abord des produits au catalogue.</div> : orderLines.map((line, index) => <div className="order-line" key={index}><label className="field"><span>Produit</span><select required value={line.productId} onChange={event => setOrderLines(lines => lines.map((item, i) => i === index ? { ...item, productId: event.target.value } : item))}><option value="">Choisir un produit</option>{products.map(product => <option key={product._id} value={product._id}>{product.nom} · {price(product.prix)}</option>)}</select></label><label className="field quantity-field"><span>Qté</span><input type="number" min="1" max="99" required value={line.quantity} onChange={event => setOrderLines(lines => lines.map((item, i) => i === index ? { ...item, quantity: Math.max(1, Number(event.target.value)) } : item))}/></label>{orderLines.length > 1 && <button type="button" className="button small danger-button remove-line" aria-label="Retirer ce produit" onClick={() => setOrderLines(lines => lines.filter((_, i) => i !== index))}>×</button>}</div>)}
      <div className="order-total"><span>Total calculé</span><strong>{price(draftTotal)}</strong></div>
      <button className="button primary" type="submit" disabled={busy || !products.length}>{busy ? 'Création…' : 'Créer la commande'}</button>
    </form></div>}
    {selected && (
      <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="order-detail-title" onClick={() => setSelected(null)}>
        <div className="modal order-modal" onClick={event => event.stopPropagation()}>
          <button type="button" className="modal-close" onClick={() => setSelected(null)} aria-label="Fermer">×</button>
          <div className="order-detail-head">
            <h2 id="order-detail-title">Commande #{selected._id.slice(-6).toUpperCase()}</h2>
            <Status value={selected.statut} />
          </div>
          <p>Détail des articles commandés par le client.</p>
          <div className="order-detail-meta">
            <div><span>Client</span><strong>{selected.nomClient}</strong></div>
            <div><span>Téléphone</span><strong>{selected.telephone}</strong></div>
            <div><span>Date</span><strong>{dateLabel(selected.createdAt)}</strong></div>
            <div><span>Service</span><strong>{selected.livraison ? 'Livraison' : selected.numeroTable ? `Sur place · Table ${selected.numeroTable}` : selected.surPlace ? 'Sur place' : 'Standard'}</strong></div>
          </div>
          <div className="order-lines-heading">
            <strong>Articles commandés ({selected.produits.reduce((sum, item) => sum + item.quantite, 0)})</strong>
          </div>
          <div className="order-detail-list">
            {selected.produits.map((item, index) => {
              const resolved = typeof item.produit === 'string'
                ? products.find(p => p._id === item.produit)
                : item.produit;
              const fallbackProduct = !resolved?.prix && typeof item.produit === 'object' && item.produit?._id
                ? products.find(p => p._id === (item.produit as { _id?: string })._id)
                : undefined;
              const name = resolved?.nom || fallbackProduct?.nom || 'Produit';
              const unitPrice = resolved?.prix ?? fallbackProduct?.prix;
              return (
                <div className="order-detail-item" key={`${name}-${index}`}>
                  <div className="order-detail-item-info">
                    <span className="order-detail-qty">{item.quantite}×</span>
                    <div>
                      <strong>{name}</strong>
                      <small>{unitPrice != null ? `${price(unitPrice)} / unité` : 'Prix unitaire indisponible'}</small>
                    </div>
                  </div>
                  <span className="order-detail-subtotal">
                    {unitPrice != null ? price(unitPrice * item.quantite) : '—'}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="order-total">
            <span>Prix total</span>
            <strong>{price(selected.coutTotal)}</strong>
          </div>
          <div className="product-detail-actions">
            <button type="button" className="button danger-button" onClick={() => { setDeleting(selected); setSelected(null); }}>Supprimer</button>
            <button type="button" className="button" onClick={() => setSelected(null)}>Fermer</button>
          </div>
        </div>
      </div>
    )}
    <ConfirmDialog
      open={Boolean(deleting)}
      title="Supprimer la commande"
      description={deleting ? `Voulez-vous vraiment supprimer la commande #${deleting._id.slice(-6).toUpperCase()} (${deleting.nomClient}) ? Cette action est irréversible.` : ''}
      busy={deletingBusy}
      onCancel={() => setDeleting(null)}
      onConfirm={() => void confirmDeleteOrder()}
    />
  </main>;
}

function Mini({ label, value, detail }: { label: string; value: string; detail: string }) { return <div className="card stat-card"><div className="stat-head">{label}</div><div className="stat-value">{value}</div><div className="stat-foot">{detail}</div></div>; }
