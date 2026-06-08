# MATCHA Music — Site Web

Site web professionnel pour Mathieu Chapignac (MATCHA), musicien guitariste et chanteur indépendant en Savoie & Haute-Savoie.

---

## Stack technique

| Composant | Technologie |
|-----------|-------------|
| Backend | Node.js + Express |
| Frontend | React + Vite |
| Base de données | Supabase (PostgreSQL) |
| Auth | JWT + bcryptjs |
| Hébergement prévu | Vercel |
| Newsletter | Brevo (SMTP) |

---

## Structure du projet

```
matcha-music/
├── backend/          → API REST Express
│   ├── src/
│   │   ├── app.js           → Point d'entrée
│   │   ├── config/          → Config Supabase
│   │   ├── controllers/     → Logique métier
│   │   ├── routes/          → Définition des routes
│   │   └── middlewares/     → Auth JWT
│   ├── .env.example
│   └── package.json
├── frontend/         → Application React
│   ├── src/
│   │   ├── App.jsx          → Routing principal
│   │   ├── pages/           → Pages publiques + admin
│   │   ├── components/      → Composants réutilisables
│   │   └── context/         → AuthContext (JWT)
│   └── package.json
├── docs/
│   ├── supabase-schema.sql  → Schéma BDD à coller dans Supabase
│   ├── backoffice-specs.md  → Spécifications back-office
│   └── recettage.md         → Plan de tests
└── vercel.json       → Config déploiement Vercel
```

---

## Installation locale

### 1. Cloner et installer les dépendances

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configurer les variables d'environnement

```bash
cd backend
cp .env.example .env
# Remplir les valeurs dans .env
```

Variables requises :
- `SUPABASE_URL` — URL de votre projet Supabase
- `SUPABASE_SERVICE_ROLE_KEY` — Clé service role Supabase
- `JWT_SECRET` — Clé secrète pour signer les tokens (chaîne aléatoire longue)
- `FRONTEND_URL` — URL du frontend (http://localhost:5173 en dev)

### 3. Initialiser la base de données Supabase

1. Créer un projet sur [supabase.com](https://supabase.com)
2. Aller dans **SQL Editor**
3. Coller et exécuter le contenu de `docs/supabase-schema.sql`
4. Créer le compte admin :

```bash
# Générer le hash du mot de passe admin
node -e "const b=require('bcryptjs'); b.hash('VotreMotDePasse', 10).then(console.log)"
```

Puis dans Supabase SQL Editor :
```sql
INSERT INTO admin_users (email, password_hash)
VALUES ('mathieu@matcha-music.fr', 'HASH_GENERE_CI_DESSUS');
```

### 4. Lancer en développement

```bash
# Terminal 1 — Backend
cd backend
npm run dev
# → API sur http://localhost:3001

# Terminal 2 — Frontend
cd frontend
npm run dev
# → Site sur http://localhost:5173
```

---

## Routes API

### Publiques
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/concerts` | Concerts à venir |
| GET | `/api/concerts/:slug` | Détail d'un concert |
| POST | `/api/courses/reserve` | Réserver un cours |
| POST | `/api/newsletter/subscribe` | S'abonner |
| GET | `/api/newsletter/unsubscribe?email=` | Se désabonner |
| GET | `/api/blog` | Articles publiés |
| GET | `/api/blog/:slug` | Article par slug |
| POST | `/api/contact` | Envoyer un message |

### Admin (JWT requis)
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/admin/auth/login` | Connexion admin |
| GET | `/api/admin/auth/verify` | Vérifier token |
| GET/POST/PUT/DELETE | `/api/concerts/admin/*` | CRUD concerts |
| GET/PUT/DELETE | `/api/courses/reservations/*` | Gestion réservations |
| GET | `/api/newsletter/subscribers` | Liste abonnés |
| GET/PUT | `/api/contact/admin/messages/*` | Messages contact |
| GET/POST/PUT/DELETE | `/api/blog/admin/*` | CRUD articles |

---

## Back-office

URL : `/admin/login`

⚠️ Cette URL n'est pas liée depuis le site public et n'est pas indexée par les moteurs de recherche.

Voir `docs/backoffice-specs.md` pour la documentation complète.

---

## Déploiement Vercel

1. Pusher le projet sur GitHub
2. Importer le repo sur [vercel.com](https://vercel.com)
3. Configurer les variables d'environnement dans le dashboard Vercel
4. Le fichier `vercel.json` gère le routing automatiquement

---

## Nom de domaine recommandé

`matcha-music.fr` — à acheter sur OVH, Ionos ou Namecheap (~10-15€/an, à la charge du client).

---

## Coûts d'hébergement estimés

| Service | Coût |
|---------|------|
| Vercel (frontend + API) | Gratuit (Hobby plan) |
| Supabase (BDD) | Gratuit (Free tier, 500MB) |
| Nom de domaine | ~12€/an |
| Brevo (newsletter) | Gratuit jusqu'à 300 emails/jour |
| **Total** | **~12€/an** |

---

## Documentation complémentaire

- `docs/supabase-schema.sql` — Schéma de la base de données
- `docs/backoffice-specs.md` — Spécifications fonctionnelles du back-office
- `docs/recettage.md` — Plan de recettage et checklist de tests
