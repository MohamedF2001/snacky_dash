# Snacky Admin

Interface d’administration Snacky réalisée avec Next.js App Router et TypeScript. Elle reprend les modules du document technique : tableau de bord, catégories, produits, commandes, promotions, visite virtuelle, paramètres et connexion.

## Démarrage

```bash
npm install
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000). La page de connexion est disponible sur `/login`.

## Backend Snacky

Les écrans d’administration utilisent l’API Express documentée dans `TECHNICAL (1).md`. Configurez `SNACKY_API_URL` dans `.env.local` (par défaut : `https://snacky-api.vercel.app/api`). Le proxy Next transmet les requêtes et conserve le JWT dans un cookie HTTP-only. La connexion administrateur utilise `/auth/admin/login`; les catégories, produits, commandes et promotions sont chargés ou modifiés par les routes du backend.

L’API actuelle ne définit pas de routes de statistiques, d’inventaire ou de visite virtuelle. Le tableau de bord calcule donc ses indicateurs à partir des commandes et produits retournés; les champs non exposés par le backend ne sont pas simulés.

Les routes présentes dans le code backend priment sur quelques écarts de la documentation : les statuts de commande acceptés sont `en cours`, `validé` et `terminé`.

## Structure

- `app/` : routes et layouts Next.js
- `components/` : navigation, tableaux et vues partagées
- `lib/` : client API et utilitaires
- `types/` : modèles TypeScript
