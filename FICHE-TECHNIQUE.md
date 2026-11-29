# Fiche technique — Snacky Admin

## Présentation

**Snacky Admin** est une interface web d’administration pour un restaurant Snacky. Elle centralise la gestion du catalogue, des catégories, des commandes et des promotions. L’application constitue la partie interface du système : les données métier sont fournies par une API distante, dont le code backend n’est pas présent dans ce dépôt.

## Technologies

| Élément | Technologie |
|---|---|
| Framework web | Next.js 14 avec App Router |
| Interface | React 18 |
| Langage | TypeScript 5 |
| Styles | CSS personnalisé |
| Communication avec le backend | Routes API Next.js servant de proxy |
| API métier | API Express Snacky distante |
| Authentification | JWT stocké dans un cookie HTTP-only |

Les dépendances applicatives principales sont Next.js, React et React DOM. Le projet comprend des scripts pour le développement, la compilation, le démarrage en production et le lint.

## Fonctionnalités

- **Tableau de bord** : chiffre d’affaires calculé à partir des commandes chargées, nombre de commandes, panier moyen, clients distincts, commandes récentes et graphiques.
- **Catégories** : consultation, création, modification et suppression.
- **Produits** : affichage en liste ou en grille, recherche, filtre par catégorie, gestion des informations et des images, création, modification et suppression.
- **Commandes** : recherche et filtre par statut, consultation des détails, création, suppression et mise à jour du statut.
- **Promotions** : création avec sélection de produits et dates, consultation et suppression.
- **Connexion administrateur** : connexion à l’API, maintien de la session et déconnexion.
- **Paramètres et visite virtuelle** : pages présentes dans l’interface, dont certaines fonctions sont encore des maquettes interactives.

Les statuts de commande utilisés par l’application sont « en cours », « validé » et « terminé ».

## Architecture

```mermaid
flowchart LR
    A[Administrateur] --> B[Interface Next.js et React]
    B --> C[Routes API Next.js]
    C --> D[API Snacky distante]
    D --> E[Données métier]
    B --> F[Cookie de session HTTP-only]
```

Les écrans appellent les routes `/api/backend/...`. Le proxy Next.js relaie les requêtes vers l’API Snacky et ajoute le jeton JWT. La route de connexion place le jeton dans un cookie HTTP-only. Le middleware redirige vers `/login` lorsqu’aucune session n’est détectée.

## Configuration et démarrage

L’URL du backend peut être configurée avec la variable `SNACKY_API_URL` dans `.env.local`. À défaut, l’application utilise `https://snacky-api.vercel.app/api`.

```bash
npm install
npm run dev
```

L’application démarre sur `http://localhost:3000`. La page de connexion est disponible à `/login`.

## Structure du dépôt

- `app/` : pages, layouts et routes API Next.js.
- `components/` : vues et composants réutilisés.
- `lib/` : client API et configuration du backend.
- `types/` : types TypeScript.
- `middleware.ts` : contrôle d’accès aux pages selon la session.
- `README.md` : notes de démarrage et informations sur l’API.

## État actuel et limites

Les catégories, produits, commandes et promotions sont connectés à l’API. Les paramètres du restaurant affichés dans l’interface ne sont pas enregistrés par le backend. La visite virtuelle utilise des scènes définies dans l’interface et n’est pas connectée à une API dédiée. Le badge « 8 » près des commandes est une valeur fixe.

Le tableau de bord calcule ses indicateurs à partir des commandes et produits renvoyés par l’API. Selon le README du projet, le backend ne fournit pas de routes dédiées aux statistiques, à l’inventaire ou à la visite virtuelle. Enfin, les types génériques dans `types/index.ts` ne correspondent pas entièrement aux structures utilisées par les vues, qui emploient notamment des identifiants `_id` et des champs en français.

## Résumé

Snacky Admin est une interface de gestion de restaurant déjà reliée à l’API pour les opérations courantes sur les produits, les catégories, les commandes et les promotions. Les pages de paramètres et de visite virtuelle restent à connecter ou à compléter côté backend.
