# Plan de Recettage — MATCHA Music

## 1. Objectif

Valider que l'ensemble des fonctionnalités du site et de l'API répondent aux attentes définies dans la note de cadrage, avant la mise en production.

---

## 2. Checklist API Backend

### Auth Admin
| Test | Résultat attendu | ✅/❌ |
|------|-----------------|-------|
| Login avec bons identifiants | Token JWT renvoyé, status 200 | |
| Login avec mauvais mot de passe | Status 401, message d'erreur | |
| Accès route admin sans token | Status 401 | |
| Accès route admin avec token expiré | Status 401 | |
| 11ème tentative de login en 15 min | Status 429 (rate limit) | |

### Concerts
| Test | Résultat attendu | ✅/❌ |
|------|-----------------|-------|
| GET /api/concerts | Liste des concerts à venir | |
| GET /api/concerts/:slug | Détail d'un concert | |
| POST /api/concerts/admin (avec token) | Concert créé, status 201 | |
| POST sans champs requis | Status 400 avec message | |
| PUT /api/concerts/admin/:id | Concert modifié | |
| DELETE /api/concerts/admin/:id | Concert supprimé | |

### Réservations cours
| Test | Résultat attendu | ✅/❌ |
|------|-----------------|-------|
| POST /api/courses/reserve (données valides) | Status 201 | |
| POST sans email | Status 400 | |
| GET /api/courses/reservations (admin) | Liste complète | |
| PUT statut vers 'confirmed' | Statut mis à jour | |
| PUT statut invalide | Status 400 | |

### Newsletter
| Test | Résultat attendu | ✅/❌ |
|------|-----------------|-------|
| POST /api/newsletter/subscribe (nouvel email) | Status 201 | |
| POST même email deux fois | Status 409 | |
| GET /unsubscribe?email=xxx | Status 200, active=false | |
| GET /api/newsletter/subscribers (admin) | Liste abonnés actifs | |

### Blog
| Test | Résultat attendu | ✅/❌ |
|------|-----------------|-------|
| GET /api/blog | Uniquement articles publiés | |
| GET /api/blog/:slug (article publié) | Status 200 | |
| GET /api/blog/:slug (article non publié) | Status 404 | |
| POST /api/admin/blog | Article créé | |
| PUT published=true | published_at automatiquement renseigné | |

### Contact
| Test | Résultat attendu | ✅/❌ |
|------|-----------------|-------|
| POST /api/contact (données valides) | Status 201 | |
| POST sans email | Status 400 | |
| GET /api/admin/contact/messages | Liste messages | |
| PUT /read | Message marqué comme lu | |

---

## 3. Checklist Frontend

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
| Chaque page a un `<title>` unique | |
| Chaque page a une `<meta description>` | |
| Les articles de blog ont un slug propre dans l'URL | |
| La page `/admin/login` a `noindex` | |
| Les images ont des attributs `alt` | |

### Performance
| Test | Objectif | Résultat | ✅/❌ |
|------|----------|----------|-------|
| Google PageSpeed (mobile) | > 85/100 | | |
| Google PageSpeed (desktop) | > 90/100 | | |
| Temps de chargement initial | < 3s | | |

---

## 4. Tests utilisateur back-office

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

## 5. PV de recettage

À signer par les deux parties une fois tous les tests validés.

| | Client | Prestataire |
|--|--------|-------------|
| Nom | Mathieu CHAPIGNAC | Dorian TARDIEU |
| Date | | |
| Signature | | |
| Réserves éventuelles | | |
