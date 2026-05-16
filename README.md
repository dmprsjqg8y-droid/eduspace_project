# 🏫 EduSpace 3D — Système de Réservation Intelligent

Plateforme complète de gestion des réservations de salles scolaires avec vue 3D interactive, assistant IA Claude et support multilingue.

---

## 📁 Structure du projet

```
eduspace-project/
├── backend/              ← API Node.js + Express + SQLite
│   ├── server.js         ← Serveur principal (30+ endpoints REST)
│   ├── school.db         ← Base de données SQLite (créée au 1er lancement)
│   ├── package.json
│   └── .env              ← Configuration (JWT secret, port…)
│
├── frontend/             ← Application React + Vite + Three.js
│   ├── src/
│   │   ├── App.jsx       ← Application principale (composants, 3D, IA)
│   │   ├── api.js        ← Client API (connecte React au backend)
│   │   └── main.jsx      ← Point d'entrée React
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .env              ← URL de l'API
│
├── package.json          ← Scripts racine (install tout, lancer tout)
└── README.md
```

---

## 🚀 Installation & Lancement

### Prérequis
- **Node.js** v18+ ([télécharger](https://nodejs.org))
- **npm** v8+

### Étape 1 — Installer les dépendances

```bash
# Dans le dossier racine eduspace-project/
npm run install:all
```

Ou manuellement :
```bash
cd backend && npm install
cd ../frontend && npm install
```

### Étape 2 — Lancer le backend (API)

```bash
cd backend
npm run dev
# → API disponible sur http://localhost:3001
# → Base de données SQLite créée et peuplée automatiquement
```

### Étape 3 — Lancer le frontend (dans un 2ème terminal)

```bash
cd frontend
npm run dev
# → Application disponible sur http://localhost:3000
```

### ✅ L'application est prête !
Ouvrez **http://localhost:3000** dans votre navigateur.

---

## 🔑 Comptes de démonstration

| Rôle          | Email                   | Mot de passe | Accès            |
|---------------|-------------------------|--------------|------------------|
| 👨‍💼 Admin      | admin@school.edu        | admin123     | Tout             |
| 👨‍🏫 Professeur | karim@school.edu        | prof123      | Réservations     |
| 👩‍🎓 Étudiant   | sara@student.edu        | sara123      | Ses réservations |
| 👨‍👩‍👧 Parent    | parent@family.ar        | parent123    | Consultation     |
| 🔧 Personnel   | omar@staff.edu          | omar123      | Salles           |

---

## ✨ Fonctionnalités

### 🌐 Interface
- **3 langues** : Français, English, العربية (RTL complet)
- Design sombre premium (bleu/vert)
- Responsive mobile + desktop

### 🏗️ Vue 3D (Three.js)
- Bâtiment scolaire 3D complet (4 étages, 12 salles)
- Rotation par drag souris/tactile
- Zoom molette
- Clic sur une salle → modal de réservation
- Couleurs temps réel : 🟢 Disponible · 🟡 Réservé · 🔴 Occupé

### 🤖 Assistant IA (Claude)
- Chatbot intégré avec contexte temps réel
- Connaît toutes les salles, réservations, statistiques
- Réponses en français, anglais ou arabe
- Suggestions cliquables

### 📅 Réservations
- Détection automatique des conflits d'horaire
- Workflow approbation (pending → confirmed/cancelled)
- Approbation par admin ou professeur
- Notes et informations complémentaires

### 📊 Tableau de bord
- KPI temps réel (disponibilité, occupation)
- Graphique d'occupation hebdomadaire
- Activité récente
- Actions rapides par rôle

### 👥 Gestion utilisateurs (admin)
- Vue tous les utilisateurs par rôle
- Statistiques d'utilisation par utilisateur
- Profil complet (bio, département, téléphone)

---

## 📡 API REST — Principaux endpoints

```
POST   /api/auth/login              → Connexion
POST   /api/auth/signup             → Inscription
GET    /api/auth/me                 → Profil actuel

GET    /api/rooms                   → Liste des salles (filtres: status, floor, type, search)
POST   /api/rooms                   → Créer salle [admin]
PUT    /api/rooms/:id               → Modifier salle [admin]
PATCH  /api/rooms/:id/status        → Changer statut [admin]
POST   /api/rooms/:id/check         → Vérifier disponibilité

GET    /api/reservations            → Liste des réservations
POST   /api/reservations            → Créer réservation
PUT    /api/reservations/:id        → Approuver/Rejeter [admin/prof]
DELETE /api/reservations/:id        → Annuler

GET    /api/users                   → Utilisateurs [admin]
PUT    /api/users/:id               → Modifier profil

GET    /api/stats                   → Statistiques [admin/prof]
GET    /api/notifications           → Mes notifications
GET    /api/health                  → Santé de l'API
```

---

## 🔧 Configuration

### Backend (`backend/.env`)
```env
PORT=3001
JWT_SECRET=change_this_in_production
NODE_ENV=development
DB_PATH=./school.db
CORS_ORIGIN=http://localhost:3000
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:3001/api
```

---

## 🌐 Déploiement en production

### Backend
```bash
cd backend
export NODE_ENV=production
export JWT_SECRET=your_very_secret_key_here
npm start
```

### Frontend
```bash
cd frontend
npm run build
# → Le dossier dist/ contient les fichiers statiques
# → Servir avec nginx, Vercel, Netlify, etc.
```

---

## 🛠️ Technologies

| Layer      | Technologies                                       |
|------------|----------------------------------------------------|
| Frontend   | React 18, Vite, Three.js r158, CSS-in-JS           |
| Backend    | Node.js, Express 4, SQLite (better-sqlite3)        |
| Auth       | JWT (jsonwebtoken), bcrypt                         |
| 3D         | Three.js, PCFSoftShadowMap, ACES tonemapping       |
| IA         | Anthropic Claude Sonnet API                        |
| Database   | SQLite3 avec WAL mode, foreign keys               |

---

*EduSpace 3D v1.0 — Construit avec React, Three.js & Claude AI*
