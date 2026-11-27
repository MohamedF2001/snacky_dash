'use client';

import { useEffect, useMemo, useState } from 'react';
import ConfirmDialog from './ConfirmDialog';
import { Icon } from './icons';
import PageHeading from './PageHeading';
import { apiRequest, type ApiFailure } from '../lib/api-client';

type Category = { _id: string; nom: string; description?: string };
type Product = { _id: string; nom: string; description?: string; prix: number; imageUrl?: string; categorie: Category | string; createdAt?: string };
const nameOf = (category: Product['categorie']) => typeof category === 'string' ? category : category?.nom ?? 'Sans catégorie';
const idOf = (category: Product['categorie']) => typeof category === 'string' ? category : category?._id ?? '';
const formatPrice = (price: number) => `${Number(price).toLocaleString('fr-FR')} FCFA`;

export default function ProductsView() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selected, setSelected] = useState<Product | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true); setError('');
    try {
      const [productData, categoryData] = await Promise.all([
        apiRequest<Product[]>('/produits'), apiRequest<Category[]>('/categories'),
      ]);
      setProducts(productData); setCategories(categoryData);
    } catch (reason) { setError((reason as ApiFailure).message ?? 'Chargement impossible.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  const visible = useMemo(() => products.filter(p => p.nom.toLowerCase().includes(query.toLowerCase()) && (category === 'all' || idOf(p.categorie) === category)), [products, query, category]);

  async function saveProduct(form: FormData) {
    setBusy(true); setError('');
    try {
      if (editing) {
        const response = await apiRequest<{ produit?: Product }>(`/produits/${editing._id}`, { method: 'PUT', body: form });
        setProducts(items => items.map(item => item._id === editing._id ? (response.produit ?? { ...item, nom: String(form.get('nom')), description: String(form.get('description')), prix: Number(form.get('prix')), categorie: categories.find(c => c._id === String(form.get('categorie'))) ?? item.categorie, imageUrl: item.imageUrl }) : item));
      } else {
        const response = await apiRequest<{ produit: Product }>('/produits', { method: 'POST', body: form });
        const created = { ...response.produit, categorie: categories.find(item => item._id === String(form.get('categorie'))) ?? response.produit.categorie };
        setProducts(items => [created, ...items]);
      }
      setAdding(false); setEditing(null);
    } catch (reason) { setError((reason as ApiFailure).message ?? 'Enregistrement impossible.'); }
    finally { setBusy(false); }
  }

  async function confirmDeleteProduct() {
    if (!deleting) return;
    setDeletingBusy(true);
    setError('');
    try {
      await apiRequest(`/produits/${deleting._id}`, { method: 'DELETE' });
      setProducts(items => items.filter(item => item._id !== deleting._id));
      setDeleting(null);
    } catch (reason) {
      setError((reason as ApiFailure).message ?? 'Suppression impossible.');
    } finally {
      setDeletingBusy(false);
    }
  }

  return <main className="page-wrap"><PageHeading title="Produits" subtitle="Gérez les produits et les images de votre menu." action={<button className="button primary" onClick={() => { setEditing(null); setAdding(true); }}>＋ Ajouter un produit</button>}/>
    <div className="stats-grid"><MiniStat label="Produits au menu" value={String(products.length)}/><MiniStat label="Catégories liées" value={String(new Set(products.map(p => idOf(p.categorie))).size)}/><MiniStat label="Avec image" value={String(products.filter(p => p.imageUrl).length)}/><MiniStat label="Sans image" value={String(products.filter(p => !p.imageUrl).length)}/></div>
    <div className="card page-card"><div className="toolbar"><div className="toolbar-left"><label className="search-inline">⌕<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher un produit…"/></label><select className="filter-select" value={category} onChange={e=>setCategory(e.target.value)}><option value="all">Toutes les catégories</option>{categories.map(c=><option key={c._id} value={c._id}>{c.nom}</option>)}</select></div><div className="toolbar-right"><div className="view-toggle" role="group" aria-label="Mode d'affichage"><button type="button" className={`view-toggle-btn ${viewMode==='list'?'active':''}`} onClick={()=>setViewMode('list')} aria-pressed={viewMode==='list'}><Icon name="list"/>Liste</button><button type="button" className={`view-toggle-btn ${viewMode==='grid'?'active':''}`} onClick={()=>setViewMode('grid')} aria-pressed={viewMode==='grid'}><Icon name="grid"/>Grille</button></div><button className="button small" onClick={()=>void load()}>↻ Actualiser</button></div></div>
      {error&&<div className="api-error" role="alert">{error}</div>}
      {viewMode==='list'?<div className="table-wrap"><table><thead><tr><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Image</th><th>Ajouté le</th><th>Actions</th></tr></thead><tbody>{visible.map(p=><tr key={p._id} className="clickable-row" onClick={()=>setSelected(p)}><td><div className="product-cell">{p.imageUrl?<img className="product-image" src={p.imageUrl} alt=""/>:<span className="food-thumb">🍔</span>}{p.nom}</div></td><td>{nameOf(p.categorie)}</td><td>{formatPrice(p.prix)}</td><td>{p.imageUrl?<a className="text-link" href={p.imageUrl} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()}>Voir l’image ↗</a>:<span className="muted">Aucune image</span>}</td><td className="muted">—</td><td><div className="row-actions"><button className="button small" onClick={e=>{e.stopPropagation();setEditing(p);setAdding(true)}}>Modifier</button><button className="button small danger-button" onClick={e=>{e.stopPropagation();setDeleting(p)}}>Supprimer</button></div></td></tr>)}</tbody></table>{loading&&<div className="empty-state">Chargement des produits…</div>}{!loading&&visible.length===0&&<div className="empty-state">{error?'Les produits ne sont pas disponibles.':'Aucun produit trouvé.'}</div>}</div>:<>
        {loading?<div className="empty-state">Chargement des produits…</div>:visible.length===0?<div className="empty-state">{error?'Les produits ne sont pas disponibles.':'Aucun produit trouvé.'}</div>:<div className="product-grid">{visible.map(p=><article className="product-card" key={p._id} onClick={()=>setSelected(p)}><div className="product-card-media">{p.imageUrl?<img src={p.imageUrl} alt={p.nom}/>:<span className="product-card-emoji">🍔</span>}<span className="product-card-badge">{nameOf(p.categorie)}</span></div><div className="product-card-body"><h3>{p.nom}</h3><p className="product-card-desc">{p.description||'Aucune description'}</p><div className="product-card-foot"><span className="product-card-price">{formatPrice(p.prix)}</span><div className="row-actions"><button className="button small" onClick={e=>{e.stopPropagation();setEditing(p);setAdding(true)}}>Modifier</button><button className="button small danger-button" aria-label={`Supprimer ${p.nom}`} onClick={e=>{e.stopPropagation();setDeleting(p)}}>×</button></div></div></div></article>)}</div>}
      </>}<div className="table-footer"><span>{visible.length} produit(s)</span><button className="button small" onClick={()=>void load()}>Actualiser</button></div>
    </div>{adding&&<div className="modal-backdrop"><form onSubmit={e=>{e.preventDefault();void saveProduct(new FormData(e.currentTarget));}} className="modal" encType="multipart/form-data"><button type="button" className="modal-close" disabled={busy} onClick={()=>{setAdding(false);setEditing(null)}}>×</button><h2>{editing?'Modifier le produit':'Nouveau produit'}</h2><p>Les images sont envoyées au backend pour leur stockage Cloudinary.</p><label className="field"><span>Nom du produit</span><input name="nom" required defaultValue={editing?.nom} placeholder="Ex. Burger maison"/></label><label className="field"><span>Description</span><input name="description" defaultValue={editing?.description} placeholder="Description du produit"/></label><div className="modal-row"><label className="field"><span>Catégorie</span><select name="categorie" required defaultValue={editing?idOf(editing.categorie):''}><option value="" disabled>Choisir une catégorie</option>{categories.map(c=><option key={c._id} value={c._id}>{c.nom}</option>)}</select></label><label className="field"><span>Prix (FCFA)</span><input name="prix" type="number" min="0.01" step="0.01" required defaultValue={editing?.prix}/></label></div><label className="field"><span>Image (facultatif, 10 Mo max.)</span><input name="image" type="file" accept="image/*"/></label><button className="button primary" type="submit" disabled={busy}>{busy&&<span className="spinner" aria-hidden="true"/>}{busy?'Enregistrement…':editing?'Enregistrer':'Ajouter au menu'}</button></form></div>}
    {selected && (
      <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="product-detail-title" onClick={() => setSelected(null)}>
        <div className="modal product-detail-modal" onClick={e => e.stopPropagation()}>
          <button type="button" className="modal-close" onClick={() => setSelected(null)} aria-label="Fermer">×</button>
          <div className="product-detail-media">
            {selected.imageUrl ? <img src={selected.imageUrl} alt={selected.nom} /> : <span>🍔</span>}
          </div>
          <span className="product-detail-category">{nameOf(selected.categorie)}</span>
          <div className="product-detail-head">
            <h2 id="product-detail-title">{selected.nom}</h2>
            <span className="product-detail-price">{formatPrice(selected.prix)}</span>
          </div>
          <p className="product-detail-desc">{selected.description || 'Aucune description renseignée pour ce produit.'}</p>
          <div className="product-detail-actions">
            <button type="button" className="button danger-button" onClick={() => { setDeleting(selected); setSelected(null); }}>Supprimer</button>
            <button type="button" className="button soft" onClick={() => { setEditing(selected); setAdding(true); setSelected(null); }}>Modifier</button>
            <button type="button" className="button" onClick={() => setSelected(null)}>Fermer</button>
          </div>
        </div>
      </div>
    )}
    <ConfirmDialog
      open={Boolean(deleting)}
      title="Supprimer le produit"
      description={deleting ? `Voulez-vous vraiment supprimer « ${deleting.nom} » ? Cette action est irréversible.` : ''}
      busy={deletingBusy}
      onCancel={() => setDeleting(null)}
      onConfirm={() => void confirmDeleteProduct()}
    />
  </main>;
}
function MiniStat({label,value}:{label:string;value:string}){return <div className="card stat-card"><div className="stat-head">{label}</div><div className="stat-value">{value}</div><div className="stat-foot">Données backend Snacky</div></div>}
