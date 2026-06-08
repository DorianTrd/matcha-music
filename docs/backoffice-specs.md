# Spécifications du Back-Office — MATCHA Music

## 1. Présentation

Le back-office est l'espace de gestion privé du site MATCHA Music, accessible uniquement à Mathieu Chapignac (admin).  
Il permet de gérer l'ensemble du contenu du site sans aucune compétence technique.

**URL d'accès :** `/admin/login` (non référencée, non visible sur le site public)  
**Accès :** Email + mot de passe → token JWT valable 7 jours

---

## 2. Modules disponibles

### 2.1 Tableau de bord
- Vue synthétique : nombre de concerts à venir, réservations en attente, abonnés newsletter, messages non lus
- Accès rapide aux actions fréquentes

### 2.2 Gestion des concerts
| Action | Description |
|--------|-------------|
| Lister | Voir tous les concerts (passés et à venir) |
| Créer | Ajouter une date : titre, date/heure, lieu, ville, description, lien billetterie |
| Modifier | Éditer n'importe quelle information |
| Supprimer | Supprimer une date (avec confirmation) |

**Champs requis :** titre, date, lieu, slug (généré automatiquement depuis le titre)

### 2.3 Gestion des réservations de cours
| Action | Description |
|--------|-------------|
| Lister | Voir toutes les demandes de réservation |
| Changer statut | `En attente` → `Confirmé` ou `Annulé` |
| Supprimer | Supprimer une réservation |

**Informations affichées :** prénom, nom, email, téléphone, message, date souhaitée, statut

### 2.4 Gestion de la newsletter
| Action | Description |
|--------|-------------|
| Lister | Voir tous les abonnés actifs avec date d'inscription |
| Exporter | Export CSV pour utilisation dans Brevo |

### 2.5 Gestion du blog
| Action | Description |
|--------|-------------|
| Lister | Voir tous les articles (publiés et brouillons) |
| Créer | Écrire un article : titre, contenu, catégorie, meta SEO |
| Modifier | Éditer un article existant |
| Publier / Dépublier | Basculer le statut de publication |
| Supprimer | Supprimer un article (avec confirmation) |

**Champs SEO par article :** meta title, meta description, slug (URL propre)  
**Catégories suggérées :** `concerts`, `cours-guitare`, `actualite`, `coulisses`

### 2.6 Messages de contact
| Action | Description |
|--------|-------------|
| Lister | Voir tous les messages reçus (badge "non lu") |
| Marquer comme lu | Garder une trace des messages traités |

---

## 3. Critères d'ergonomie (client non-technicien)

- Interface en **français uniquement**
- Formulaires simples avec validation en temps réel
- Confirmations avant toute suppression (`"Voulez-vous vraiment supprimer ?"`)
- Slugs générés automatiquement depuis les titres (modifiables si besoin)
- Messages de succès/erreur clairs et compréhensibles
- Responsive : utilisable depuis un smartphone

---

## 4. Sécurité

- Toutes les routes admin nécessitent un token JWT valide
- Token stocké côté client, durée de vie 7 jours
- Rate limiting sur le login (10 tentatives / 15 min)
- Pas de création de compte en ligne (l'admin est créé directement en BDD)
- Page `/admin/login` non indexée (balise `noindex`)

---

## 5. Stack technique du back-office

| Composant | Technologie |
|-----------|-------------|
| Framework frontend | React + React Router v6 |
| Authentification | JWT (stocké en mémoire / localStorage) |
| Appels API | Fetch vers API Express |
| Style | CSS responsive, mobile first |
