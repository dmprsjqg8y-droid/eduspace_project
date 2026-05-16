# Rapport du projet EduSpace

## 1. Présentation générale

**EduSpace** est une application de gestion de réservation de salles scolaires avec interface web React, vue 3D interactive et backend Node.js/Express.

Le projet supporte :
- gestion des utilisateurs par rôle (admin, professeur, étudiant, personnel)
- réservation de salles avec validation d'horaires
- statut des réservations (pending, confirmed, cancelled)
- vue 3D interactive des salles via Three.js
- interface multilingue : français, anglais, arabe

> Ce document présente l'architecture, les fonctionnalités, le workflow et la configuration du projet.

---

## 2. Structure du projet

```
eduspace-project/
├── backend/              ← API Node.js + Express
│   ├── data.json         ← stockage local des salles, utilisateurs, réservations
│   ├── package.json
│   └── server.js         ← logique API et règles métier
├── frontend/             ← application React + Vite + Three.js
│   ├── public/
│   ├── src/
│   │   ├── App.jsx       ← application principale et interface utilisateur
│   │   ├── api.js        ← client API
│   │   └── main.jsx      ← point d'entrée React
│   ├── package.json
│   └── vite.config.js
├── package.json          ← scripts racine et dépendances globales
└── README.md
```

---

## 3. Objectifs et fonctionnalités clés

### 3.1 Objectifs

- Permettre aux utilisateurs de réserver des salles selon leur rôle
- Afficher un planning clair et gérer les conflits d'horaires
- Offrir une représentation visuelle 3D du bâtiment et des salles
- Fournir des statistiques et un dashboard adapté aux rôles

### 3.2 Fonctionnalités principales

- Authentification JWT
- Gestion des rôles : admin, teacher, student, staff
- Création/modification d'utilisateurs et de salles
- Réservation avec vérification d'overlap horaire
- Tableau de bord avec KPIs et statistiques
- Vue 3D interactive des pièces
- Interface multilingue (FR/EN/AR)
- Notifications pour les réservations et approbations
- API REST complète pour le frontend

---

## 4. Architecture technique

### 4.1 Architecture backend

- `Express` pour le serveur HTTP
- `dotenv`, `helmet`, `cors`, `morgan` pour la sécurité et le logging
- `bcryptjs` pour le hash des mots de passe
- `jsonwebtoken` pour la gestion des tokens JWT
- `data.json` comme stockage local simple

### 4.2 Architecture frontend

- `React` + `Vite`
- `Three.js` pour la vue 3D du bâtiment
- CSS global dans `App.jsx`
- Navigation et composants gérés dans un seul fichier `App.jsx`

### 4.3 Flux de données

```mermaid
flowchart LR
  A[Utilisateur] -->|Login / Signup| B[Frontend React]
  B -->|API REST| C[Backend Express]
  C -->|lit/écrit| D[data.json]
  B -->|affiche| E[Vue 3D + Planning]
  C -->|retourne| F[JSON réservations / salles / users]
```

---

## 5. Composants principaux

### Backend

- `server.js`
  - routes d'authentification : `/api/auth/login`, `/api/auth/signup`, `/api/auth/me`
  - routes de salles : `/api/rooms`, `/api/rooms/:id`, `/api/rooms/:id/check`
  - routes de réservations : `/api/reservations`, `/api/reservations/:id`
  - routes utilisateurs : `/api/users`, `/api/users/:id`
  - statistiques : `/api/stats`
  - notifications : `/api/notifications`

### Frontend

- `App.jsx`
  - interface de connexion / inscription
  - dashboard multi-rôle
  - page planning
  - page 3D des salles
  - chat IA et gestion des langues

- `api.js`
  - wrapper des appels fetch vers le backend
  - centralise les headers JWT

---

## 6. Diagramme de l’architecture

```mermaid
graph TD
  subgraph Frontend
    FE1[React App]
    FE2[Three.js 3D View]
    FE3[Schedule Page]
  end
  subgraph Backend
    BE1[Express API]
    BE2[Auth JWT]
    BE3[Data storage]
  end
  FE1 -->|Requêtes API| BE1
  FE2 -->|Données salles| BE1
  FE3 -->|Réservations| BE1
  BE1 --> BE2
  BE1 --> BE3
```

---

## 7. Description du workflow utilisateur

1. L'utilisateur se connecte via le frontend.
2. Le frontend envoie les informations à `/api/auth/login`.
3. Le serveur valide et renvoie un token JWT.
4. Le frontend récupère la liste des salles et réservations.
5. L'utilisateur peut réserver une salle depuis le planning ou la vue 3D.
6. L'API vérifie les conflits horaires avant de créer la réservation.
7. Si l'utilisateur est admin, la réservation est confirmée immédiatement ; sinon elle passe en `pending`.
8. Les admins peuvent approuver ou rejeter les réservations.

---

## 8. Exemples de diagrammes

### 8.1 Diagramme de séquence de réservation

```mermaid
sequenceDiagram
  participant U as Utilisateur
  participant F as Frontend
  participant B as Backend
  participant D as Data.json

  U->>F: Rempli formulaire réservation
  F->>B: POST /api/reservations
  B->>D: Vérification conflit
  D-->>B: Conflit ok / conflit détecté
  B-->>F: Confirmation pending/confirmed
  F-->>U: Affiche statut de réservation
```

### 8.2 Diagramme de flux de rôle

```mermaid
flowchart TB
  Admin -->|gère| Rooms
  Admin -->|approuve| Reservations
  Teacher -->|réserve| Rooms
  Student -->|consulte| Schedule
  Staff -->|supervise| Rooms
```

---

## 9. Installation et exécution

### 9.1 Installation

```bash
cd eduspace-project
npm install
cd backend && npm install
cd ../frontend && npm install
```

### 9.2 Lancement

```bash
cd backend && npm run dev
cd ../frontend && npm run dev
```

### 9.3 URL d'accès

- Frontend : `http://localhost:3000`
- Backend : `http://localhost:3001`

---

## 10. API principales

| Méthode | Route | Description |
|---|---|---|
| POST | `/api/auth/login` | Authentification |
| POST | `/api/auth/signup` | Inscription |
| GET | `/api/auth/me` | Profil utilisateur |
| GET | `/api/rooms` | Liste des salles |
| POST | `/api/reservations` | Créer réservation |
| PUT | `/api/reservations/:id` | Approuver / modifier réservation |
| GET | `/api/stats` | Statistiques |

---

## 11. Points forts du projet

- Interface unifiée pour tous les rôles
- Vérification des conflits de réservation côté serveur
- Système de statut clair (`pending`, `confirmed`, `cancelled`)
- Vue 3D immersive grâce à Three.js
- Support multilingue complet

---

## 12. Recommandations pour une version finale

- Ajouter des captures d'écran réelles du dashboard et de la vue 3D
- Ajouter un **schéma de base de données** visuel
- Créer des images des pages clés : connexion, planning, 3D, liste de réservations
- Ajouter un design de marque et un sommaire pour un rapport PDF

---

## 13. Images et captures à intégrer

1. `screenshots/login.png` — page de connexion
2. `screenshots/dashboard.png` — tableau de bord principal
3. `screenshots/3d-view.png` — vue 3D interactive des salles
4. `screenshots/schedule.png` — planning des réservations

> Note : ces images sont des emplacements suggérés. Remplacez-les par des captures réelles du projet.

---

## 14. Annexes

- `frontend/src/App.jsx` contient la majeure partie de l’interface et du planning
- `backend/server.js` contient la logique métier, les règles de réservation et l’authentification
- `frontend/package.json` et `backend/package.json` listent les dépendances utilisées

---

## 15. Tableau des rôles utilisateurs

| Rôle | Accès principal | Actions possibles |
|---|---|---|
| Admin | Gestion complète | Créer/modifier salles, approuver réservations, gérer utilisateurs |
| Teacher | Réservations | Créer réservation, consulter planning, voir stats |
| Student | Consultation/réservation | Réserver salle, voir ses propres réservations |
| Staff | Supervision | Consulter salles, voir réservations |

