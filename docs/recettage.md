# Plan de Recettage — MATCHA Music

## 1. Objectif

Valider que l'ensemble des fonctionnalités du site et de l'API répondent aux attentes définies dans la note de cadrage, avant la mise en production.

---

## 2. Stratégie de tests

**Démarche adoptée :**

1. **Tests API** — exécutés manuellement en local (backend Node/Express + base Supabase) via `curl`, en ciblant systématiquement les cas nominaux (réponse attendue) et les cas d'erreur (champs manquants, accès non autorisé, ressource introuvable). Les cas qui créeraient des données réelles en base (ex: nouvelle réservation, nouvel abonné newsletter, nouveau message de contact avec envoi d'email réel) ne sont **pas** exécutés automatiquement — ils sont à valider manuellement par le prestataire sur un environnement de pré-prod pour ne pas polluer les données de production.
2. **Tests frontend / responsive** — vérification manuelle au navigateur (DevTools en mode responsive, viewport 375px) sur Chrome, Firefox, Safari, Edge.
3. **Tests back-office** — recette fonctionnelle de chaque action CRUD admin, en conditions réelles avec un compte admin valide.
4. **Tests SEO** — vérification technique des balises, fichiers `sitemap.xml`/`robots.txt`, et test réel de partage de lien via les debuggers Facebook/LinkedIn.
5. **Test utilisateur** — Mathieu réalise les tâches du back-office seul, sans assistance, en conditions réelles. Ce test ne peut être simulé ; il nécessite sa présence.

**Environnements :** tests API et SEO technique réalisés en local (`NODE_ENV=development`). ⚠️ Le rate limiting (login admin, routes `/api`) est **désactivé en développement** ([app.js:37,45](../backend/app.js#L37)) — son bon fonctionnement (429 après 10 tentatives) doit être revalidé sur l'environnement de pré-prod/prod où `NODE_ENV=production`.

---

## 3. Checklist API Backend

### Auth Admin
| Test | Résultat attendu | ✅/❌ |
|------|-----------------|-------|
| Login avec bons identifiants | Token JWT renvoyé, status 200 | ⚠️ Non testé — aucun identifiant admin valide disponible pour ce test, à faire par le prestataire/Mathieu |
| Login avec mauvais mot de passe | Status 401, message d'erreur | ✅ (testé en local, 401) |
| Login sans email/mot de passe | Status 400 | ✅ (testé en local, 400) |
| Accès route admin sans token | Status 401 | ✅ (testé sur 6 routes admin différentes, toutes 401) |
| Accès route admin avec token invalide | Status 401 | ✅ (testé en local, 401) |
| Accès route admin avec token expiré | Status 401 | ✅ (testé avec un JWT signé expiré, 401) |
| Accès route admin avec token valide | Status 200, accès aux données | ✅ (testé en local avec un JWT signé valide) |
| 11ème tentative de login en 15 min | Status 429 (rate limit) | ❌ Non déclenché en local — le rate limiting est désactivé hors `NODE_ENV=production` ([app.js:37](../backend/app.js#L37)). **À retester en pré-prod/prod.** |

### Concerts
| Test | Résultat attendu | ✅/❌ |
|------|-----------------|-------|
| GET /api/concerts | Liste des concerts à venir | ✅ (testé en local, 200) |
| GET /api/concerts/:slug (existant) | Détail d'un concert, status 200 | ✅ (testé en local, 200) |
| GET /api/concerts/:slug (inexistant) | Status 404 | ✅ (testé en local, 404) |
| GET /api/concerts/admin/all (token valide) | Liste complète, status 200 | ✅ (testé en local, 200) |
| GET /api/concerts/admin/all (sans token) | Status 401 | ✅ (testé en local, 401) |
| POST /api/concerts/admin (token valide, sans champs requis) | Status 400 avec message | ✅ (testé en local, 400) |
| POST /api/concerts/admin (données valides) | Concert créé, status 201 | ⚠️ Non testé — créerait un vrai concert en base, à valider en pré-prod |
| PUT /api/concerts/admin/:id | Concert modifié | ⚠️ Non testé — modifierait une vraie donnée, à valider en pré-prod |
| DELETE /api/concerts/admin/:id | Concert supprimé | ⚠️ Non testé — supprimerait une vraie donnée, à valider en pré-prod |

### Réservations cours
| Test | Résultat attendu | ✅/❌ |
|------|-----------------|-------|
| GET /api/courses/available-days | Liste des jours disponibles | ✅ (testé en local, 200) |
| POST /api/courses/reserve (sans champs requis) | Status 400 | ✅ (testé en local, 400) |
| POST /api/courses/reserve (données valides) | Status 201 | ⚠️ Non testé — créerait une vraie réservation + email réel, à valider en pré-prod |
| GET /api/courses/reservations (sans token) | Status 401 | ✅ (testé en local, 401) |
| GET /api/courses/reservations (token valide) | Liste complète, status 200 | ✅ (testé en local, 200) |
| PUT statut invalide | Status 400 | ✅ (testé en local, 400) |
| PUT statut vers 'confirmed' (donnée réelle) | Statut mis à jour | ⚠️ Non testé — modifierait une vraie donnée, à valider en pré-prod |
| PUT jours disponibles invalides | Status 400 | ✅ (testé en local, 400) |

### Newsletter
| Test | Résultat attendu | ✅/❌ |
|------|-----------------|-------|
| POST /api/newsletter/subscribe (sans email) | Status 400 | ✅ (testé en local, 400) |
| POST /api/newsletter/subscribe (nouvel email) | Status 201 | ⚠️ Non testé — créerait un vrai abonné + email réel, à valider en pré-prod |
| POST même email deux fois | Status 409 | ⚠️ Non testé — dépend du test précédent |
| GET /unsubscribe?email=xxx | Status 200, active=false | ⚠️ Non testé — modifierait une vraie donnée |
| GET /api/newsletter/subscribers (sans token) | Status 401 | ✅ (testé en local, 401) |
| GET /api/newsletter/subscribers (token valide) | Liste abonnés actifs, status 200 | ✅ (testé en local, 200) |

### Blog
| Test | Résultat attendu | ✅/❌ |
|------|-----------------|-------|
| GET /api/blog | Uniquement articles publiés, status 200 | ✅ (testé en local, 200) |
| GET /api/blog/:slug (article publié) | Status 200 | ✅ (testé en local sur `mon-histoire`, 200) |
| GET /api/blog/:slug (inexistant) | Status 404 | ✅ (testé en local, 404) |
| GET /api/blog/admin/all (sans token) | Status 401 | ✅ (testé en local, 401) |
| GET /api/blog/admin/all (token valide) | Liste complète, status 200 | ✅ (testé en local, 200) |
| POST /api/admin/blog | Article créé | ⚠️ Non testé — créerait un vrai article, à valider en pré-prod |
| PUT published=true | published_at automatiquement renseigné | ⚠️ Non testé — modifierait une vraie donnée |
| POST /api/admin/blog avec un slug déjà existant | Status 409, message "Ce slug est déjà utilisé..." affiché dans le formulaire admin | ⚠️ Non testé directement (nécessite un slug réel dupliqué) — logique vérifiée par lecture de code ([blogController.js](../backend/controllers/blogController.js)) |

### Contact
| Test | Résultat attendu | ✅/❌ |
|------|-----------------|-------|
| POST /api/contact (sans champs requis) | Status 400 | ✅ (testé en local, 400) |
| POST /api/contact (données valides) | Status 201 | ⚠️ Non testé — enverrait un vrai email à l'admin, à valider en pré-prod |
| GET /api/admin/contact/messages (sans token) | Status 401 | ✅ (testé en local, 401) |
| GET /api/admin/contact/messages (token valide) | Liste messages, status 200 | ✅ (testé en local, 200) |
| PUT /read (sans champ `read`) | Status 400 | ✅ (testé en local, 400) |
| PUT /read (donnée réelle) | Message marqué comme lu | ✅ (testé en local) |

---

## 4. Checklist Frontend

### Responsive / Mobile First
| Test | Device | ✅/❌ |
|------|--------|-------|
| Navbar responsive (menu burger mobile) | iPhone 12, Galaxy S21 | |
| Page Accueil lisible sur mobile | 375px | |
| Formulaire réservation utilisable sur mobile | 375px | |
| Calendrier concerts lisible sur mobile | 375px | |
| Page blog lisible sur mobile | 375px | |
| Back-office utilisable sur mobile | 375px | |

### Navigateurs
| Navigateur | Version | ✅/❌ |
|-----------|---------|-------|
| Chrome | Dernière | |
| Firefox | Dernière | |
| Safari | Dernière | |
| Edge | Dernière | |

### SEO
| Test | ✅/❌ |
|------|-------|
| Chaque page a un `<title>` unique | ✅ (vérifié par lecture de code — toutes les pages publiques utilisent le composant `Seo`) |
| Chaque page a une `<meta description>` | ✅ (idem) |
| Les articles de blog ont un slug propre dans l'URL | ✅ (`/blog/:slug`, vérifié) |
| Chaque page publique a un `<link rel="canonical">` | ✅ (généré par le composant `Seo`) |
| Chaque page publique a les balises `og:title`/`og:description`/`og:image`/`og:url`/`og:type` | ✅ (généré par le composant `Seo`) |
| Les balises `twitter:card`/`twitter:title`/`twitter:image` sont présentes | ✅ (généré par le composant `Seo`) |
| Un article de blog avec image utilise sa propre image en `og:image` (pas l'image par défaut) | ✅ (vérifié par lecture de code, `BlogPostPage` passe `post.image_url`) |
| `/sitemap.xml` est accessible et liste les pages statiques + tous les articles publiés | ✅ (testé en local : 200, XML valide avec 3 articles publiés) |
| `/robots.txt` est accessible et bloque `/admin` | ✅ (vérifié dans `frontend/dist/robots.txt` après build) |
| Toutes les pages `/admin/*` ont `noindex` | ✅ (vérifié par lecture de code sur toutes les pages admin) |
| Les images ont des attributs `alt` | ⚠️ Non vérifié systématiquement — à contrôler page par page |
| Partager un lien (Facebook/LinkedIn/WhatsApp debugger) affiche le bon titre/image | ⚠️ Non testable en local — nécessite une URL publique accessible (à refaire une fois le domaine en ligne) |

### Performance
| Test | Objectif | Résultat | ✅/❌ |
|------|----------|----------|-------|
| Google PageSpeed (desktop) | > 90/100 | 98/100 (Performance), 91/100 (Accessibilité), 100/100 (Bonnes pratiques), 100/100 (SEO) | ✅ |
| Google PageSpeed (mobile) | > 85/100 | Audit initial : FCP 2,8s / LCP 4,4s / SI 4,6s (connexion 4G lente simulée). Plusieurs correctifs appliqués depuis (code-splitting des routes : bundle JS principal réduit de 174 Ko à 112 Ko ; correction d'un débordement horizontal sur mobile). Score global mobile à remesurer après ces correctifs | ⚠️ À reconfirmer |
| Temps de chargement initial | < 3s | 0,7s (FCP/LCP) en desktop | ✅ (desktop) |

---

## 5. Tests utilisateur back-office

Faire tester à Mathieu les actions suivantes sans aide :

| Tâche | Durée max | ✅/❌ |
|-------|-----------|-------|
| Se connecter au back-office | 1 min | |
| Ajouter un concert | 3 min | |
| Confirmer une réservation de cours | 2 min | |
| Écrire et publier un article de blog | 10 min | |
| Voir les abonnés newsletter | 1 min | |
| Lire un message de contact | 1 min | |

**Critère de succès :** 100% des tâches accomplies sans assistance technique.

---

## 6. PV de recettage

À signer par les deux parties une fois tous les tests validés.

| | Client | Prestataire |
|--|--------|-------------|
| Nom | Mathieu CHAPIGNAC | Dorian TARDIEU |
| Date | | |
| Signature | | |
| Réserves éventuelles | | |
