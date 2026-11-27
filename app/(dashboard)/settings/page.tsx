'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import PageHeading from "../../../components/PageHeading";
import { adminLogout } from "../../../lib/api-client";

export default function SettingsPage() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await adminLogout();
      router.replace('/login');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <main className="page-wrap">
      <PageHeading
        title="Paramètres"
        subtitle="Gérez les informations et les préférences de votre restaurant."
        action={
          <button className="button primary">
            Enregistrer les modifications
          </button>
        }
      />
      <div className="content-grid">
        <div className="card page-card">
          <h2 className="card-title">Informations du restaurant</h2>
          <p className="card-note">
            Ces informations sont visibles par vos clients.
          </p>
          <div className="settings-grid">
            <Field label="Nom du restaurant" value="Snacky Restaurant" />
            <Field label="Adresse e-mail" value="admin@fastfood.com" />
            <Field label="Téléphone" value="+229 01 00 00 00 00" />
            <Field label="Adresse" value="Cotonou , Bénin" />
            <Field label="Devise" value="Franc CFA (FCFA)" />
            <Field label="Horaires" value="Tous les jours · 10:00 – 22:00" />
          </div>
        </div>
        <div className="card page-card">
          <h2 className="card-title">Préférences</h2>
          <p className="card-note">
            Personnalisez votre espace d’administration.
          </p>
          <div className="setting-row">
            <div>
              <strong>Notifications de commande</strong>
              <small>Recevoir une alerte à chaque nouvelle commande.</small>
            </div>
            <span className="toggle on" />
          </div>
          <div className="setting-row">
            <div>
              <strong>Alertes de stock faible</strong>
              <small>Être averti sous 5 unités restantes.</small>
            </div>
            <span className="toggle on" />
          </div>
          <div className="setting-row">
            <div>
              <strong>E-mails de synthèse</strong>
              <small>Recevoir un récapitulatif chaque semaine.</small>
            </div>
            <span className="toggle" />
          </div>
          <div className="setting-row" style={{ marginTop: 8 }}>
            <div>
              <strong>Session administrateur</strong>
              <small>Fermer votre session actuelle sur cet appareil.</small>
            </div>
            <button
              type="button"
              className="button danger"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
            >
              {loggingOut && <span className="spinner" aria-hidden="true" />}
              {loggingOut ? 'Déconnexion…' : 'Se déconnecter'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
function Field({ label, value }: { label: string; value: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input defaultValue={value} />
    </label>
  );
}
