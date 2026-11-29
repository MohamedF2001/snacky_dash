'use client';

import { useEffect, useState } from 'react';
import ConfirmDialog from './ConfirmDialog';
import { Icon } from './icons';
import PageHeading from './PageHeading';
import Status from './Status';
import { apiRequest, type ApiFailure } from '../lib/api-client';

type Product = {
  _id: string;
  nom: string;
  description?: string;
  prix: number;
  imageUrl?: string;
};

type Promotion = {
  _id: string;
  nom: string;
  tarif: number;
  produits: Array<Product | string>;
  dateDebut: string;
  dateFin: string;
};

const formatPrice = (value: number) => `${Number(value).toLocaleString('fr-FR')} FCFA`;

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
};

const toDateInput = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

function getPromotionStatus(promo: Promotion) {
  const now = new Date();
  const start = new Date(promo.dateDebut);
  const end = new Date(promo.dateFin);
  if (now < start) return { key: 'scheduled' as const, label: 'Programmée', badge: 'draft' };
  if (now > end) return { key: 'expired' as const, label: 'Expirée', badge: 'inactive' };
  return { key: 'active' as const, label: 'Active', badge: 'active' };
}

export default function PromotionsView() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Promotion | null>(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Promotion | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [promos, items] = await Promise.all([
        apiRequest<Promotion[]>('/promotions'),
        apiRequest<Product[]>('/produits'),
      ]);
      setPromotions(promos);
      setProducts(items);
      setSelected((current) => (current ? promos.find((p) => p._id === current._id) ?? null : null));
    } catch (reason) {
      setError((reason as ApiFailure).message ?? 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function resolveProducts(promo: Promotion): Product[] {
    return promo.produits
      .map((item) => {
        if (typeof item === 'string') {
          return products.find((p) => p._id === item) ?? { _id: item, nom: 'Produit', prix: 0 };
        }
        const full = products.find((p) => p._id === item._id);
        return full ? { ...full, ...item } : item;
      });
  }

  async function savePromotion(form: FormData) {
    setSaving(true);
    setError('');
    const payload = {
      nom: String(form.get('nom') || '').trim(),
      tarif: Number(form.get('tarif')),
      produits: form.getAll('produits').map(String),
      dateDebut: new Date(String(form.get('dateDebut'))).toISOString(),
      dateFin: new Date(String(form.get('dateFin'))).toISOString(),
    };
    try {
      if (editing) {
        const result = await apiRequest<Promotion>(`/promotions/${editing._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setPromotions((list) => list.map((item) => (item._id === editing._id ? result : item)));
        setSelected((current) => (current?._id === editing._id ? result : current));
        setEditing(null);
      } else {
        const result = await apiRequest<Promotion>('/promotions', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setPromotions((list) => [result, ...list]);
        setAdding(false);
      }
    } catch (reason) {
      setError((reason as ApiFailure).message ?? (editing ? 'Modification impossible.' : 'Création impossible.'));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDeletePromotion() {
    if (!deleting) return;
    setDeletingBusy(true);
    setError('');
    try {
      await apiRequest(`/promotions/${deleting._id}`, { method: 'DELETE' });
      setPromotions((items) => items.filter((item) => item._id !== deleting._id));
      if (selected?._id === deleting._id) setSelected(null);
      setDeleting(null);
    } catch (reason) {
      setError((reason as ApiFailure).message ?? 'Suppression impossible.');
    } finally {
      setDeletingBusy(false);
    }
  }

  const active = promotions.filter((p) => getPromotionStatus(p).key === 'active').length;
  const modalOpen = adding || Boolean(editing);
  const editingProductIds = editing
    ? editing.produits.map((item) => (typeof item === 'string' ? item : item._id))
    : [];

  return (
    <main className="page-wrap">
      {selected ? (
        <>
          <div className="promo-detail-header">
            <div className="promo-detail-title-wrap">
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSelected(null)}
                aria-label="Retour à la liste"
              >
                <Icon name="back" width={16} height={16} />
              </button>
              <h1 className="promo-detail-title">{selected.nom}</h1>
            </div>
            <div className="promo-detail-header-actions">
              <button
                type="button"
                className="icon-btn"
                onClick={() => setEditing(selected)}
                aria-label={`Modifier ${selected.nom}`}
                title="Modifier"
              >
                <Icon name="edit" width={16} height={16} />
              </button>
              <button
                type="button"
                className="icon-btn danger-icon"
                onClick={() => setDeleting(selected)}
                aria-label={`Supprimer ${selected.nom}`}
                title="Supprimer"
              >
                <Icon name="trash" width={16} height={16} />
              </button>
            </div>
          </div>

          {error && (
            <div className="api-error" role="alert">
              {error}
            </div>
          )}

          {(() => {
            const status = getPromotionStatus(selected);
            const includedProducts = resolveProducts(selected);
            return (
              <div className="promo-detail-grid">
                <div className="promo-detail-col">
                  <section className="card promo-detail-card">
                    <div className="promo-info-row">
                      <span className="promo-info-icon orange">
                        <Icon name="tag" width={18} height={18} />
                      </span>
                      <div>
                        <span className="promo-info-label">Nom de la promotion</span>
                        <strong className="promo-info-value">{selected.nom}</strong>
                      </div>
                    </div>
                    <div className="promo-info-divider" />
                    <div className="promo-info-row">
                      <span className="promo-info-icon green">CFA</span>
                      <div>
                        <span className="promo-info-label">Tarif promotionnel</span>
                        <strong className="promo-info-value highlight">{formatPrice(selected.tarif)}</strong>
                      </div>
                    </div>
                  </section>

                  <section className="card promo-detail-card">
                    <div className="promo-section-head">
                      <h2 className="promo-section-title">
                        <span className="promo-info-icon blue" style={{ width: 32, height: 32, borderRadius: 9 }}>
                          <Icon name="calendar" width={16} height={16} />
                        </span>
                        Période de validité
                      </h2>
                    </div>

                    <div className="promo-dates-grid">
                      <div className="promo-date-box start">
                        <span className="promo-date-label">Date de début</span>
                        <div className="promo-date-value">{formatDate(selected.dateDebut)}</div>
                      </div>
                      <div className="promo-date-box end">
                        <span className="promo-date-label">Date de fin</span>
                        <div className="promo-date-value">{formatDate(selected.dateFin)}</div>
                      </div>
                    </div>

                    <div className={`promo-status-banner ${status.key}`}>
                      <Icon name="check" width={16} height={16} />
                      <span>Statut : {status.label}</span>
                    </div>
                  </section>

                  <div className="promo-detail-actions">
                    <button type="button" className="button" onClick={() => setSelected(null)}>
                      <Icon name="back" width={15} height={15} />
                      Retour à la liste
                    </button>
                    <button type="button" className="button primary" onClick={() => setEditing(selected)}>
                      <Icon name="edit" width={15} height={15} />
                      Modifier
                    </button>
                  </div>
                </div>

                <section className="card promo-detail-card">
                  <div className="promo-section-head">
                    <h2 className="promo-section-title">
                      <span className="promo-info-icon orange" style={{ width: 32, height: 32, borderRadius: 9 }}>
                        <Icon name="box" width={16} height={16} />
                      </span>
                      Produits inclus
                    </h2>
                    <span className="promo-count-pill">
                      {includedProducts.length} produit{includedProducts.length > 1 ? 's' : ''}
                    </span>
                  </div>

                  {includedProducts.length === 0 ? (
                    <div className="empty-state compact">Aucun produit associé à cette promotion.</div>
                  ) : (
                    <div className="promo-products-list">
                      {includedProducts.map((product) => (
                        <div className="promo-product-row" key={product._id}>
                          <div className="promo-product-left">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                alt={product.nom}
                                className="promo-product-thumb"
                              />
                            ) : (
                              <div className="promo-product-thumb">🍽️</div>
                            )}
                            <div className="promo-product-info">
                              <strong>{product.nom}</strong>
                              <p>{product.description || 'Produit du catalogue Snacky.'}</p>
                            </div>
                          </div>
                          <span className="promo-product-price">{formatPrice(product.prix)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            );
          })()}
        </>
      ) : (
        <>
          <PageHeading
            title="Promotions"
            subtitle="Gérez vos tarifs promotionnels et les produits associés."
            action={
              <button className="button primary" onClick={() => setAdding(true)}>
                ＋ Créer une promotion
              </button>
            }
          />
          <div className="stats-grid">
            <div className="card stat-card">
              <div className="stat-head">Promotions actives</div>
              <div className="stat-value">{active}</div>
              <div className="stat-foot">Sur {promotions.length} promotions enregistrées</div>
            </div>
            <div className="card stat-card">
              <div className="stat-head">Promotions programmées</div>
              <div className="stat-value">
                {promotions.filter((p) => new Date(p.dateDebut) > new Date()).length}
              </div>
              <div className="stat-foot">Démarrent à une date future</div>
            </div>
            <div className="card stat-card">
              <div className="stat-head">Produits associés</div>
              <div className="stat-value">
                {new Set(promotions.flatMap((p) => p.produits.map((item) => (typeof item === 'string' ? item : item._id)))).size}
              </div>
              <div className="stat-foot">Produits uniques en promotion</div>
            </div>
            <div className="card stat-card">
              <div className="stat-head">Catalogue</div>
              <div className="stat-value">{products.length}</div>
              <div className="stat-foot">Produits disponibles dans l’API</div>
            </div>
          </div>

          <div className="toolbar">
            <span className="eyebrow">VOS PROMOTIONS · {promotions.length}</span>
            <button className="button" onClick={() => void load()}>
              ↻ Actualiser
            </button>
          </div>

          {error && (
            <div className="api-error" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <div className="empty-state">Chargement des promotions…</div>
          ) : promotions.length === 0 ? (
            <div className="card empty-state">Aucune promotion créée.</div>
          ) : (
            <section className="promotion-grid">
              {promotions.map((p, i) => {
                const status = getPromotionStatus(p);
                const productNames = p.produits
                  .map((item) =>
                    typeof item === 'string'
                      ? products.find((x) => x._id === item)?.nom
                      : item.nom ?? 'Produit'
                  )
                  .filter(Boolean)
                  .join(', ');
                return (
                  <article
                    className={`card promo-card ${['', 'peach', 'purple'][i % 3]}`}
                    key={p._id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelected(p)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelected(p);
                      }
                    }}
                  >
                    <span className="promo-code">{p.produits.length} PRODUIT(S)</span>
                    <div className="promo-art">{['🍔', '🍟', '🍰'][i % 3]}</div>
                    <h3>{p.nom}</h3>
                    <p>{productNames || 'Produits associés'}</p>
                    <div className="promo-bottom">
                      <span>
                        {formatPrice(p.tarif)} ·{' '}
                        {new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(
                          new Date(p.dateFin)
                        )}
                      </span>
                      <span>
                        <Status value={status.badge} />
                      </span>
                    </div>
                    <button
                      type="button"
                      className="promo-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleting(p);
                      }}
                      aria-label={`Supprimer ${p.nom}`}
                    >
                      Supprimer
                    </button>
                  </article>
                );
              })}
            </section>
          )}
        </>
      )}

      {modalOpen && (
        <div className="modal-backdrop">
          <form
            key={editing?._id ?? 'new'}
            onSubmit={(e) => {
              e.preventDefault();
              void savePromotion(new FormData(e.currentTarget));
            }}
            className="modal"
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => {
                setAdding(false);
                setEditing(null);
              }}
            >
              ×
            </button>
            <h2>{editing ? 'Modifier la promotion' : 'Nouvelle promotion'}</h2>
            <p>Définissez un tarif réduit et les produits concernés.</p>
            <label className="field">
              <span>Nom de la promotion</span>
              <input
                name="nom"
                required
                defaultValue={editing?.nom ?? ''}
                placeholder="Ex. Menu déjeuner"
              />
            </label>
            <label className="field">
              <span>Tarif promotionnel (FCFA)</span>
              <input
                name="tarif"
                type="number"
                min="0.01"
                step="0.01"
                required
                defaultValue={editing?.tarif ?? ''}
              />
            </label>
            <label className="field">
              <span>Produits associés</span>
              <select
                name="produits"
                required
                multiple
                defaultValue={editingProductIds}
                size={Math.min(5, Math.max(products.length, 2))}
              >
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.nom} · {formatPrice(p.prix)}
                  </option>
                ))}
              </select>
              <small className="muted">
                Maintenez Ctrl (Windows) ou ⌘ (Mac) pour sélectionner plusieurs produits.
              </small>
            </label>
            <div className="modal-row">
              <label className="field">
                <span>Date de début</span>
                <input
                  name="dateDebut"
                  type="date"
                  required
                  defaultValue={toDateInput(editing?.dateDebut)}
                />
              </label>
              <label className="field">
                <span>Date de fin</span>
                <input
                  name="dateFin"
                  type="date"
                  required
                  defaultValue={toDateInput(editing?.dateFin)}
                />
              </label>
            </div>
            <button className="button primary" type="submit" disabled={saving}>
              {saving && <span className="spinner" />}
              {editing ? 'Enregistrer les modifications' : 'Créer la promotion'}
            </button>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Supprimer la promotion"
        description={
          deleting
            ? `Voulez-vous vraiment supprimer la promotion « ${deleting.nom} » ? Cette action est irréversible.`
            : ''
        }
        busy={deletingBusy}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void confirmDeletePromotion()}
      />
    </main>
  );
}
