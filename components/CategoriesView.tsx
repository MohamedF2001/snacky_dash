'use client';

import { useEffect, useState } from 'react';
import ConfirmDialog from './ConfirmDialog';
import PageHeading from './PageHeading';
import { apiRequest, type ApiFailure } from '../lib/api-client';

type Category = { _id: string; nom: string; description?: string; date?: string };
const emojiFor = (name: string) => /boisson/i.test(name) ? '🥤' : /dessert/i.test(name) ? '🍰' : /accompagnement/i.test(name) ? '🍟' : /burger/i.test(name) ? '🍔' : '🍽️';
export default function CategoriesView() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      setCategories(await apiRequest<Category[]>('/categories'));
    } catch (reason) {
      setError((reason as ApiFailure).message ?? 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(form: FormData) {
    const payload = {
      nom: String(form.get('nom') || '').trim(),
      description: String(form.get('description') || ''),
    };
    setSaving(true);
    setError('');
    try {
      if (editing) {
        const result = await apiRequest<{ categorie: Category }>(`/categories/${editing._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setCategories(items => items.map(item => (item._id === editing._id ? result.categorie : item)));
      } else {
        const result = await apiRequest<{ categorie: Category }>('/categories', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setCategories(items => [result.categorie, ...items]);
      }
      setAdding(false);
      setEditing(null);
    } catch (reason) {
      setError((reason as ApiFailure).message ?? 'Enregistrement impossible.');
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeletingBusy(true);
    setError('');
    try {
      await apiRequest(`/categories/${deleting._id}`, { method: 'DELETE' });
      setCategories(items => items.filter(item => item._id !== deleting._id));
      setDeleting(null);
    } catch (reason) {
      setError((reason as ApiFailure).message ?? 'Suppression impossible.');
    } finally {
      setDeletingBusy(false);
    }
  }

  return (
    <main className="page-wrap">
      <PageHeading
        title="Catégories"
        subtitle="Organisez les produits de votre menu en quelques clics."
        action={
          <button
            className="button primary"
            onClick={() => {
              setEditing(null);
              setAdding(true);
            }}
          >
            ＋ Nouvelle catégorie
          </button>
        }
      />
      <div className="toolbar">
        <div className="eyebrow">{categories.length} CATÉGORIES</div>
        <button className="button" onClick={() => void load()}>
          ↻ Actualiser
        </button>
      </div>
      {error && (
        <div className="api-error" role="alert">
          {error}
        </div>
      )}
      <section className="category-grid">
        {categories.map(c => (
          <article className="card category-card" key={c._id}>
            <div className="category-emoji">{emojiFor(c.nom)}</div>
            <div>
              <h3>{c.nom}</h3>
              <p>{c.description || 'Catégorie du menu'}</p>
            </div>
            <div className="category-actions">
              <button
                className="button small"
                onClick={() => {
                  setEditing(c);
                  setAdding(true);
                }}
              >
                Modifier
              </button>
              <button
                className="button small danger-button"
                aria-label={`Supprimer ${c.nom}`}
                onClick={() => setDeleting(c)}
              >
                ×
              </button>
            </div>
          </article>
        ))}
      </section>
      {loading && <div className="empty-state">Chargement des catégories…</div>}
      {!loading && !categories.length && !error && (
        <div className="empty-state">Aucune catégorie enregistrée.</div>
      )}
      <div
        className="card"
        style={{ padding: 20, marginTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
      >
        <div>
          <h2 className="card-title">Conseil d’organisation</h2>
          <p className="card-note">
            Placez vos catégories les plus populaires en premier pour faciliter la commande.
          </p>
        </div>
        <button className="button soft" onClick={() => void load()}>
          Actualiser
        </button>
      </div>
      {adding && (
        <div className="modal-backdrop">
          <form
            onSubmit={e => {
              e.preventDefault();
              void save(new FormData(e.currentTarget));
            }}
            className="modal"
          >
            <button
              type="button"
              className="modal-close"
              disabled={saving}
              onClick={() => {
                setAdding(false);
                setEditing(null);
              }}
            >
              ×
            </button>
            <h2>{editing ? 'Modifier la catégorie' : 'Nouvelle catégorie'}</h2>
            <p>Organisez les produits de votre menu.</p>
            <label className="field">
              <span>Nom</span>
              <input name="nom" required defaultValue={editing?.nom} placeholder="Ex. Menus du jour" />
            </label>
            <label className="field">
              <span>Description</span>
              <input name="description" defaultValue={editing?.description} placeholder="Une courte description" />
            </label>
            <button className="button primary" type="submit" disabled={saving}>
              {saving && <span className="spinner" aria-hidden="true" />}
              {saving ? 'Enregistrement…' : editing ? 'Enregistrer' : 'Créer la catégorie'}
            </button>
          </form>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Supprimer la catégorie"
        description={
          deleting
            ? `Voulez-vous vraiment supprimer « ${deleting.nom} » ? Cette action est irréversible.`
            : ''
        }
        busy={deletingBusy}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
      />
    </main>
  );
}
