import { useState, useEffect, useRef, useCallback, useMemo, Fragment } from "react"

import * as THREE from "three"

const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:3001"

const apiFetch = async (path, options = {}) => {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) }
  const token = localStorage.getItem("edu_token")
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const error = data?.error || data?.message || "Erreur réseau"
    throw new Error(typeof error === "string" ? error : JSON.stringify(error))
  }
  return data
}

const loadBackendState = async ({ setUsers, setRooms, setReservations }) => {
  const [users, rooms, reservations] = await Promise.all([
    apiFetch("/api/users"),
    apiFetch("/api/rooms"),
    apiFetch("/api/reservations"),
  ])
  if (Array.isArray(users)) setUsers(users)
  if (Array.isArray(rooms)) setRooms(rooms)
  if (Array.isArray(reservations)) setReservations(reservations)
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// PREMIUM DESIGN SYSTEM
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const D = {
  // Base: noir + blanc
  bg: "#ffffff",
  bgCard: "#f5f5f5",
  bgEl: "#eeeeee",
  bgHov: "#e0e0e0",
  bgGlass: "rgba(0,0,0,0.85)",

  border: "#d9d9d9",
  borderM: "#cccccc",
  borderL: "#000000",

  blue: "#000000",
  blueL: "#222222",
  blueD: "#333333",
  blueGlow: "rgba(0,0,0,0.25)",

  // Accent neutre (on mappe toutes les couleurs à l’accent bleu pour un thème basique)
  cyan: "#222222",
  cyanL: "#000000",
  cyanGlow: "rgba(0,0,0,0.18)",

  green: "#000000",
  greenL: "#222222",
  greenG: "rgba(0,0,0,0.12)",

  amber: "#000000",
  amberL: "#222222",
  amberG: "rgba(0,0,0,0.12)",

  red: "#000000",
  redL: "#222222",
  redG: "rgba(0,0,0,0.12)",

  purple: "#000000",
  purpleG: "rgba(0,0,0,0.12)",

  orange: "#000000",

  textPrimary: "#000000",
  textSecondary: "#333333",
  textMuted: "#666666",
  textDisabled: "#999999",
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// GLOBAL CSS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html, body, #root { height: 100%; overflow: hidden; }
body {
  background: #ffffff;
  font-family: Arial, Helvetica, sans-serif;
  color: #000000;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
.ar { font-family: Arial, Helvetica, sans-serif !important; direction: rtl; }
.ar * { font-family: Arial, Helvetica, sans-serif !important; }
.mono { font-family: 'JetBrains Mono', monospace; }

::-webkit-scrollbar { width: 5px; height: 5px; }
::-webkit-scrollbar-track { background: #ffffff; }


::-webkit-scrollbar-thumb { background: #cccccc; border-radius: 10px; }
::-webkit-scrollbar-thumb:hover { background: #aaaaaa; }

/* ── ANIMATIONS ── */
@keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
@keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
@keyframes slideFromRight { from { opacity:0; transform:translateX(24px); } to { opacity:1; transform:translateX(0); } }
@keyframes slideFromLeft { from { opacity:0; transform:translateX(-24px); } to { opacity:1; transform:translateX(0); } }
@keyframes scaleIn { from { opacity:0; transform:scale(0.94); } to { opacity:1; transform:scale(1); } }
@keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.35; } }
@keyframes ping { 0% { transform:scale(1); opacity:1; } 75%,100% { transform:scale(2); opacity:0; } }
@keyframes spin { to { transform:rotate(360deg); } }
@keyframes shimmer { 0% { background-position:-200% 0; } 100% { background-position:200% 0; } }
@keyframes glow-pulse {
  0%,100% { box-shadow: 0 0 8px rgba(0,0,0,0.3), 0 0 20px rgba(0,0,0,0.1); }
  50% { box-shadow: 0 0 20px rgba(0,0,0,0.6), 0 0 40px rgba(0,0,0,0.2); }
}
@keyframes float { 0%,100% { transform:translateY(0px); } 50% { transform:translateY(-10px); } }
@keyframes scan-line { 0% { top:-2px; } 100% { top:100%; } }
@keyframes chat-dot { 0%,100% { transform:translateY(0); opacity:0.5; } 50% { transform:translateY(-5px); opacity:1; } }
@keyframes slide-up-in { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
@keyframes status-change { 0% { transform:scale(1); } 50% { transform:scale(1.3); } 100% { transform:scale(1); } }

.anim-fadeUp { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }
.anim-fadeIn { animation: fadeIn 0.35s ease both; }
.anim-slideRight { animation: slideFromRight 0.4s cubic-bezier(0.16,1,0.3,1) both; }
.anim-slideLeft { animation: slideFromLeft 0.4s cubic-bezier(0.16,1,0.3,1) both; }
.anim-scaleIn { animation: scaleIn 0.35s cubic-bezier(0.16,1,0.3,1) both; }
.anim-float { animation: float 4s ease-in-out infinite; }
.anim-glow { animation: glow-pulse 2.5s ease infinite; }
.anim-pulse { animation: pulse 2s ease infinite; }
.anim-spin { animation: spin 0.8s linear infinite; }
.anim-chat-dot { animation: chat-dot 1.3s ease infinite; }
.anim-slide-up { animation: slide-up-in 0.3s ease both; }

/* ── BASE COMPONENTS ── */
.btn {
  cursor: pointer; border: none; outline: none;
  font-family: 'Inter', sans-serif; font-weight: 600;
  letter-spacing: -0.01em;
  transition: all 0.18s cubic-bezier(0.16,1,0.3,1);
  position: relative; overflow: hidden;
}
.btn::after {
  content: ''; position: absolute; inset: 0;
  background: rgba(255,255,255,0);
  transition: background 0.15s ease;
}
.btn:hover::after { background: rgba(0,0,0,0.05); }
.btn:active { transform: scale(0.96) !important; }
.btn:disabled { opacity: 0.45; cursor: not-allowed; transform: none !important; }

.inp {
  width: 100%;
  background: #ffffff;
  border: 1.5px solid #cccccc;
  border-radius: 10px;
  color: #000000;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 450;
  outline: none;
  transition: all 0.2s ease;
  padding: 11px 14px;
}
.inp:focus {
  border-color: #000000;
  background: #f5f5f5;
  box-shadow: 0 0 0 3px rgba(0,0,0,0.12), 0 0 16px rgba(0,0,0,0.06);
}
.inp::placeholder { color: #999999; }
.inp:hover:not(:focus) { border-color: #bbbbbb; }

.card {
  background: #f5f5f5;
  border: 1px solid #d9d9d9;
  border-radius: 16px;
}
.card-hover {
  transition: all 0.22s cubic-bezier(0.16,1,0.3,1);
  cursor: pointer;
}
.card-hover:hover {
  border-color: #aaaaaa;
  background: #eeeeee;
  transform: translateY(-2px);
  box-shadow: 0 12px 40px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.15);
}

.glass {
  background: rgba(255,255,255,0.95);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(0,0,0,0.2);
}

.tag {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 3px 10px; border-radius: 999px;
  font-size: 11.5px; font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
}

/* ── GRID PATTERN ── */
.grid-pattern {
  background-image:
    linear-gradient(rgba(0,0,0,0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0,0,0,0.04) 1px, transparent 1px);
  background-size: 40px 40px;
}

/* ── CHAT / BOT LABELS (hide) ── */
.edu-hide {
  display: none !important;
}


/* ── SCAN EFFECT ── */
.scan-effect {
  position: relative;
  overflow: hidden;
}
.scan-effect::after {
  content: '';
  position: absolute; left: 0; right: 0;
  height: 1.5px;
  background: linear-gradient(90deg, transparent, rgba(6,182,212,0.6), transparent);
  animation: scan-line 4s linear infinite;
  pointer-events: none;
}

/* ── SIDEBAR ── */
.nav-item {
  display: flex; align-items: center; gap: 11px;
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 500;
  color: #64748b;
  cursor: pointer; border: none;
  background: transparent;
  font-family: 'Inter', sans-serif;
  letter-spacing: -0.01em;
  transition: all 0.15s ease;
  width: 100%;
  text-align: left;
}
.nav-item:hover {
  background: rgba(0,0,0,0.07);
  color: #333333;
}
.nav-item.active {
  background: rgba(0,0,0,0.12);
  color: #000000;
  font-weight: 600;
  border: 1px solid rgba(0,0,0,0.2);
}
.nav-item.active .nav-icon { opacity: 1; }

/* ── STATUS DOTS ── */
.status-dot {
  width: 8px; height: 8px; border-radius: 50%;
  flex-shrink: 0; position: relative;
}
.status-dot.available { background: #10b981; box-shadow: 0 0 8px rgba(16,185,129,0.6); }
.status-dot.reserved { background: #f59e0b; box-shadow: 0 0 8px rgba(245,158,11,0.6); }
.status-dot.occupied { background: #ef4444; box-shadow: 0 0 8px rgba(239,68,68,0.6); }

/* ── STAT CARD ── */
.stat-card {
  background: #f5f5f5;
  border: 1px solid #d9d9d9;
  border-radius: 16px;
  padding: 22px 24px;
  transition: all 0.2s ease;
  cursor: default;
  flex: 1;
  min-width: 140px;
}
.stat-card:hover {
  border-color: #bbbbbb;
  background: #eeeeee;
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.15);
}

/* ── CHATBOT ── */
.chat-msg { animation: slide-up-in 0.25s ease both; }
.typing-dot { animation: chat-dot 1.3s ease infinite; }
.typing-dot:nth-child(2) { animation-delay: 0.15s; }
.typing-dot:nth-child(3) { animation-delay: 0.3s; }

/* ── MODAL OVERLAY ── */
.modal-overlay {
  position: fixed; inset: 0; z-index: 400;
  background: rgba(5,9,20,0.88);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: flex; align-items: center; justify-content: center;
  padding: 20px;
  animation: fadeIn 0.2s ease both;
}

/* ── SHIMMER SKELETON ── */
.skeleton {
  background: linear-gradient(90deg, #0a1120 25%, #111e30 50%, #0a1120 75%);
  background-size: 200% 100%;
  animation: shimmer 1.8s infinite;
  border-radius: 8px;
}

/* ── SCROLLBAR CUSTOM ── */
.custom-scroll { overflow-y: auto; }
.custom-scroll::-webkit-scrollbar { width: 4px; }
.custom-scroll::-webkit-scrollbar-track { background: transparent; }
.custom-scroll::-webkit-scrollbar-thumb { background: #cccccc; border-radius: 10px; }

/* ── GRADIENT TEXT ── */
.gradient-text {
  background: linear-gradient(135deg, #000000, #333333);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* ── NEON BORDER ── */
.neon-blue { box-shadow: 0 0 20px rgba(0,0,0,0.3), 0 0 60px rgba(0,0,0,0.1); }
.neon-green { box-shadow: 0 0 20px rgba(16,185,129,0.3), 0 0 60px rgba(16,185,129,0.1); }
`

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// TRANSLATIONS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const LANG = {
  fr: {
    appName:"EduSpace", appSub:"School Management System",
    login:"Se connecter", signup:"Créer un compte", logout:"Déconnexion",
    email:"Adresse email", password:"Mot de passe", fullName:"Nom complet", role:"Rôle",
    demo:"Connexion rapide",noAcc:"Pas encore de compte ?",hasAcc:"Déjà un compte ?",
    fillAll:"Veuillez remplir tous les champs",wrongCreds:"Email ou mot de passe incorrect",
    student:"Étudiant", teacher:"Professeur", admin:"Administrateur", parent:"Parent", staff:"Personnel",
    dashboard:"Tableau de bord", view3d:"Vue 3D", rooms:"Salles", reservations:"Réservations",
    schedule:"Emploi du temps", users:"Utilisateurs", stats:"Statistiques",
    chat:"Assistant IA", profile:"Mon profil", settings:"Paramètres",
    available:"Disponible", reserved:"Réservé", occupied:"Occupé",
    confirmed:"Confirmé", pending:"En attente", cancelled:"Annulé",
    reserve:"Réserver", cancel:"Annuler", confirm:"Confirmer",
    approve:"Approuver", reject:"Rejeter", save:"Enregistrer",
    search:"Rechercher…", filter:"Filtrer", all:"Tous",
    floor:"Étage", capacity:"Capacité", equipment:"Équipements",
    date:"Date", timeFrom:"Heure début", timeTo:"Heure fin", purpose:"Objet",
    seats:"places", details:"Détails",
    totalRooms:"Salles totales", availRooms:"Disponibles",
    myRes:"Mes réservations", allRes:"Toutes les réservations",
    occupancyRate:"Taux d'occupation", pendingApprovals:"En attente",
    realtimeLabel:"Temps réel actif",
    welcomeBack:"Bon retour,", goodMorning:"Bonjour,", goodAfternoon:"Bon après-midi,",
    yourRole:"Votre rôle", yourDept:"Département",
    quickActions:"Actions rapides", recentActivity:"Activité récente",
    makeReservation:"Nouvelle réservation", view3DMap:"Voir la carte 3D",
    mySchedule:"Mon planning", manageUsers:"Gérer les utilisateurs",
    noReservations:"Aucune réservation pour le moment",
    reservSuccess:"Réservation confirmée avec succès !",
    reservPending:"Réservation soumise — en attente d'approbation",
    conflictMsg:"Créneau déjà réservé pour cette salle",
    roomInfo:"Informations sur la salle",
    weeklyOccupancy:"Occupation hebdomadaire",
    byStatus:"Par statut", byRole:"Par rôle", perRoom:"Par salle",
    adminSchedule:"Vue globale des réservations",
    teacherSchedule:"Votre emploi du temps professeur",
    studentSchedule:"Votre emploi du temps étudiant",
    noSchedule:"Aucun événement cette semaine",
    language:"Langue", theme:"Thème",
    aiName:"Assistant EduSpace",
    aiGreeting:"Bonjour ! Je suis votre assistant IA intégré. Je connais vos salles, réservations et emplois du temps en temps réel. Comment puis-je vous aider ?",
    aiHints:["Quelles salles sont disponibles ?","Quel est le taux d'occupation ?","Réservations en attente d'approbation ?","Meilleure salle pour 40 personnes ?"],
    typeMessage:"Écrivez votre message…",
    apiError:"Erreur de connexion à l'IA. Vérifiez votre connexion.",
    profileTitle:"Profil & Paramètres",
    saveSuccess:"✓ Modifications enregistrées",
    dept:"Département", phone:"Téléphone",
    noResults:"Aucun résultat trouvé",
    totalStudents:"Étudiants", totalTeachers:"Professeurs",
    total:"Total",
  },

}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// DATA
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const ROOMS_DATA = [
  // ── SALLES DE COURS ──────────────────────────────────────────
  {id:1, code:"A-101",name:"Salle A101",         building:"Bâtiment A",floor:1,capacity:32,type:"classroom",   equipment:["Vidéoprojecteur 4K","Tableau interactif","WiFi 6","Climatisation","Système son"],  status:"available",posX:-7,posZ:-6,area:65},
  {id:2, code:"A-102",name:"Salle A102",         building:"Bâtiment A",floor:1,capacity:28,type:"classroom",   equipment:["Vidéoprojecteur HD","WiFi","Tableau blanc","Stores motorisés"],                      status:"reserved", posX:-3,posZ:-6,area:58},
  {id:3, code:"A-103",name:"Salle A103",         building:"Bâtiment A",floor:1,capacity:36,type:"classroom",   equipment:["Tableau interactif","WiFi 6","Climatisation","Enregistreur"],                        status:"available",posX: 1,posZ:-6,area:68},
  {id:4, code:"A-104",name:"Salle A104",         building:"Bâtiment A",floor:1,capacity:40,type:"classroom",   equipment:["Projecteur 4K","Caméra visioconf","WiFi 6","Micro"],                                 status:"available",posX: 5,posZ:-6,area:80},
  {id:5, code:"B-201",name:"Salle B201",         building:"Bâtiment B",floor:2,capacity:30,type:"classroom",   equipment:["Projecteur HD","Micro cravate","WiFi","Stores"],                                     status:"available",posX:-7,posZ:-1,area:62},
  {id:6, code:"B-202",name:"Salle B202",         building:"Bâtiment B",floor:2,capacity:24,type:"seminar",     equipment:["Écran 85 pouces","Visioconférence Teams","WiFi 6","Whiteboard"],                     status:"reserved", posX:-3,posZ:-1,area:50},
  {id:9, code:"C-301",name:"Salle C301",         building:"Bâtiment C",floor:3,capacity:32,type:"classroom",   equipment:["Projecteur 4K","WiFi","Tableau blanc","Fenêtres panoramiques"],                      status:"available",posX:-7,posZ: 4,area:68},
  {id:11,code:"C-303",name:"Salle Conférences",  building:"Bâtiment C",floor:3,capacity:50,type:"conference",  equipment:["Visioconf multi-sites","Écran interactif","Micro-conférence","WiFi 6"],               status:"available",posX: 1,posZ: 4,area:95},
  // ── LABORATOIRES ─────────────────────────────────────────────
  {id:7, code:"A-LAB",name:"Labo Informatique",  building:"Bâtiment A",floor:1,capacity:36,type:"lab",         equipment:["30 PC Dell","Serveur local","Clim dédié","Imprimante réseau","Projecteur"],           status:"occupied", posX: 5,posZ:-1,area:90},
  {id:8, code:"A-SCI",name:"Labo Sciences",      building:"Bâtiment A",floor:1,capacity:24,type:"lab",         equipment:["Microscopes Leica","Hottes aspirantes","Tables gaz","Réactifs sécurisés","Hotte"],    status:"reserved", posX: 5,posZ: 4,area:110},
  // ── ESPACES COMMUNS ───────────────────────────────────────────
  {id:10,code:"A-AMP",name:"Amphithéâtre",       building:"Bâtiment A",floor:0,capacity:320,type:"amphitheater",equipment:["Scène 120m²","Son Dolby Atmos","Éclairage scénique","4 Projecteurs","Stream HD"],   status:"occupied", posX:-3,posZ: 4,area:850,noReserve:false},
  {id:12,code:"C-BIB",name:"Bibliothèque",       building:"Bâtiment C",floor:1,capacity:90,type:"library",     equipment:["Zone silence 40 places","60 PC","WiFi 6E","Scanner livres","Imprimante 3D"],           status:"available",posX:-7,posZ: 9,area:400},
  {id:13,code:"D-GYM",name:"Gymnase",            building:"Bâtiment D",floor:0,capacity:150,type:"sport",      equipment:["Terrain 800m²","Vestiaires","Tribunes 150p","Sonorisation","Douches"],                 status:"available",posX: 5,posZ: 9,area:900},
  // ── ADMINISTRATION ────────────────────────────────────────────
  {id:14,code:"ADM-DIR",name:"Direction",        building:"Administration",floor:1,capacity:10,type:"admin",    equipment:["Bureau directeur","Salle réunion","Téléphone","Wifi sécurisé","Coffre"],               status:"available",posX:-11,posZ:-6,area:45,noReserve:true},
  {id:15,code:"ADM-SEC",name:"Secrétariat",      building:"Administration",floor:1,capacity:5, type:"admin",    equipment:["Accueil étudiants","Imprimante","Scanner","Téléphone","Photocopieur"],                 status:"available",posX:-11,posZ:-2,area:30,noReserve:true},
  {id:16,code:"ADM-SAL",name:"Salle des profs",  building:"Administration",floor:1,capacity:20,type:"admin",    equipment:["Tables réunion","Wifi","Casiers profs","Machine café","Tableau"],                     status:"available",posX:-11,posZ: 2,area:50,noReserve:false},
  {id:17,code:"ADM-INF",name:"Infirmerie",       building:"Administration",floor:1,capacity:4, type:"medical",  equipment:["2 lits repos","Trousse soins","Armoire médicaments","Téléphone urgence"],              status:"available",posX:-11,posZ: 6,area:20,noReserve:true},
  // ── BUVETTE / CAFÉTÉRIA ───────────────────────────────────────
  {id:18,code:"CAF-01",name:"Cafétéria",         building:"Bâtiment C",floor:0,capacity:120,type:"cafeteria",  equipment:["Cuisine équipée","40 tables","Distributeurs","Bar","Terrasse ext."],                   status:"available",posX: 1,posZ: 9,area:250,noReserve:false},
  {id:19,code:"CAF-BUV",name:"Buvette",          building:"Bâtiment C",floor:0,capacity:30, type:"cafeteria",  equipment:["Comptoir","Machine café","Sandwichs","Boissons","Snacks"],                            status:"available",posX:-3,posZ: 9,area:45,noReserve:false},
  // ── COULOIRS (non réservables, affichage info seulement) ──────
  {id:20,code:"COR-A1",name:"Couloir Bât. A RDC",building:"Bâtiment A",floor:1,capacity:0,type:"corridor",    equipment:["Panneaux affichage","Extincteurs","Issues secours"],                                    status:"available",posX:-1,posZ:-3.5,area:120,noReserve:true},
  {id:21,code:"COR-B2",name:"Couloir Bât. B R+1", building:"Bâtiment B",floor:2,capacity:0,type:"corridor",   equipment:["Panneaux affichage","Rampe PMR","Escaliers"],                                          status:"available",posX:-1,posZ: 1,area:90,noReserve:true},
  // ── TOILETTES ─────────────────────────────────────────────────
  {id:22,code:"WC-A-H",name:"Toilettes Hommes A", building:"Bâtiment A",floor:1,capacity:0,type:"toilet",     equipment:["4 cabines","Lavabos","Sèche-mains","PMR adapté"],                                      status:"available",posX: 9,posZ:-3.5,area:25,noReserve:true},
  {id:23,code:"WC-A-F",name:"Toilettes Femmes A",  building:"Bâtiment A",floor:1,capacity:0,type:"toilet",    equipment:["4 cabines","Lavabos","Sèche-mains","Table à langer"],                                  status:"available",posX: 9,posZ: 1,area:25,noReserve:true},
  {id:24,code:"WC-C-H",name:"Toilettes Hommes C",  building:"Bâtiment C",floor:3,capacity:0,type:"toilet",    equipment:["3 cabines","Lavabos","Sèche-mains"],                                                   status:"available",posX: 9,posZ: 6,area:20,noReserve:true},
  {id:25,code:"WC-C-F",name:"Toilettes Femmes C",  building:"Bâtiment C",floor:3,capacity:0,type:"toilet",    equipment:["3 cabines","Lavabos","Sèche-mains","PMR adapté"],                                      status:"available",posX: 9,posZ:10,area:20,noReserve:true},
]

const USERS_DATA = [
  {id:1,name:"Ibrahim Al-Mansouri",email:"admin@school.edu",pw:"$2a$10$Kc6N.ldxWu1bSsHEJWOL9eSdhS4/AmJEPUc5hM5v1ZOvdJkHtT5xK",role:"admin",avatar:"‍",dept:"Direction Générale",phone:"+213 21 555 001",joined:"2019-09-01",bio:"Directeur de l'établissement"},
  {id:2,name:"Prof. Karim Benali",email:"karim@school.edu",pw:"$2a$10$NSb6GasEMT52tJw6tyyMguCXH1yUNTYcRkMjoNhLch2VFR8lNQ3hi",role:"teacher",avatar:"‍",dept:"Mathématiques",phone:"+213 21 555 002",joined:"2020-09-01",bio:"Professeur agrégé"},
  {id:3,name:"Dr. Amira Hadj",email:"amira@school.edu",pw:"$2a$10$ZDnho9e4U2nH4RW8Zovp5eDtCRvBsX.V0mvFR1jntddd2k04.68g2",role:"teacher",avatar:"‍",dept:"Sciences Naturelles",phone:"+213 21 555 003",joined:"2020-09-01",bio:"Docteur en biologie"},
  {id:4,name:"M. Youcef Tlemcani",email:"youcef@school.edu",pw:"$2a$10$5ZpTu8qTSEu/Y2pzTH6CCupu06DSg0uHrKEO1r//Htn/1bDvXjdXG",role:"teacher",avatar:"‍",dept:"Informatique",phone:"+213 21 555 004",joined:"2021-09-01",bio:"Ingénieur informaticien"},
  {id:5,name:"Sara Messaoudi",email:"sara@student.edu",pw:"$2a$10$5ZpTu8qTSEu/Y2pzTH6CCupu06DSg0uHrKEO1r//Htn/1bDvXjdXG",role:"student",avatar:"‍",dept:"Licence 3 Informatique",phone:"+213 21 555 005",joined:"2023-09-01",bio:"Major de promotion"},
  {id:6,name:"Amine Boudiaf",email:"amine@student.edu",pw:"$2a$10$NSb6GasEMT52tJw6tyyMguCXH1yUNTYcRkMjoNhLch2VFR8lNQ3hi",role:"student",avatar:"‍",dept:"Master 1 IA",phone:"+213 21 555 006",joined:"2022-09-01",bio:"Passionné d'IA"},
  {id:7,name:"Lina Cherif",email:"lina@student.edu",pw:"$2a$10$ZDnho9e4U2nH4RW8Zovp5eDtCRvBsX.V0mvFR1jntddd2k04.68g2",role:"student",avatar:"‍",dept:"Licence 2 Maths",phone:"+213 21 555 007",joined:"2024-09-01",bio:"Étudiante sérieuse"},
]

const RES_DATA = [
  {id:1,roomId:2,userId:2,date:"2026-05-04",from:"09:00",to:"11:00",purpose:"Cours Algèbre Linéaire — 3ème année",status:"confirmed",note:"Prévoir les calculatrices"},
  {id:2,roomId:3,userId:5,date:"2026-05-04",from:"14:00",to:"17:00",purpose:"TP Python — Projet Machine Learning",status:"confirmed",note:""},
  {id:3,roomId:10,userId:3,date:"2026-05-05",from:"10:00",to:"12:30",purpose:"TP Biologie Moléculaire — Groupe B",status:"pending",note:"Réactifs à préparer"},
  {id:4,roomId:7,userId:2,date:"2026-05-06",from:"13:00",to:"16:00",purpose:"Conférence Nationale IA & Éducation",status:"confirmed",note:"500 participants attendus"},
  {id:5,roomId:1,userId:5,date:"2026-05-07",from:"08:00",to:"10:00",purpose:"Révisions Examen Final Algorithmique",status:"pending",note:"Groupe de 8 étudiants"},
  {id:6,roomId:11,userId:3,date:"2026-05-08",from:"09:00",to:"12:00",purpose:"Soutenance Master — Sara Messaoudi",status:"confirmed",note:"Jury de 5 membres"},
  {id:7,roomId:5,userId:6,date:"2026-05-05",from:"14:00",to:"16:00",purpose:"Séminaire Deep Learning — Club IA",status:"pending",note:"Inscription requise"},
  {id:8,roomId:8,userId:7,date:"2026-05-06",from:"08:00",to:"20:00",purpose:"Accès bibliothèque — Semaine d'examens",status:"confirmed",note:"Horaires étendus"},
  {id:9,roomId:9,userId:4,date:"2026-05-09",from:"10:00",to:"12:00",purpose:"Cours Réseaux et Sécurité",status:"confirmed",note:""},
  {id:10,roomId:6,userId:2,date:"2026-05-10",from:"14:00",to:"15:30",purpose:"Réunion Conseil Pédagogique",status:"pending",note:"Présence obligatoire"},
]

const ROLE_ICONS = {admin:"",teacher:"",student:"",parent:""}
const ROLE_COLORS = {admin:D.blue,teacher:D.blue,student:D.blue,parent:D.blue}
const ROLE_BG = {admin:"transparent",teacher:"transparent",student:"transparent",parent:"transparent"}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CLAUDE AI  — with smart local fallback
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
async function askClaude(messages, systemPrompt) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 900,
      system: systemPrompt,
      messages,
    }),
  })
  const d = await r.json().catch(() => { throw new Error(`HTTP ${r.status}`) })
  if (!r.ok) throw new Error(d?.error?.message || `HTTP ${r.status}`)
  const text = d.content?.filter(b => b.type === "text").map(b => b.text).join("\n")
  if (!text) throw new Error("Empty response from API")
  return text
}

// Smart local AI fallback — answers from real data without API
function localAnswer(msg, rooms, reservations, users, lang) {
  const q = msg.toLowerCase()
  const avail = rooms.filter(r => r.status === "available")
  const pend  = reservations.filter(r => r.status === "pending")
  const conf  = reservations.filter(r => r.status === "confirmed")
  const oRate = Math.round(((rooms.length - avail.length) / rooms.length) * 100)

  // Available rooms
  if (q.match(/disponible/)) {
    return `Salles disponibles maintenant (${avail.length}) :\n${avail.map(r=>`• ${r.code} — ${r.name} [${r.capacity} places]`).join("\n")}\n\nTaux d'occupation : ${oRate}%`
  }
  // Pending reservations
  if (q.match(/attente|approbation|approv/)) {
    if (pend.length === 0) {
      return "Aucune réservation en attente d'approbation"
    }
    const lines = pend.map(r => {
      const rm = rooms.find(x => x.id === r.roomId)
      const ru = users.find(x => x.id === r.userId)
      return `• ${rm?.code} — ${r.date} ${r.from}-${r.to} — ${ru?.name} : "${r.purpose}"`
    }).join("\n")
    return `Réservations en attente d'approbation (${pend.length}) :\n${lines}`
  }
  // Occupancy
  if (q.match(/taux|occupation|moyenne/)) {
    return `Taux d'occupation actuel : **${oRate}%**\n• Disponibles : ${avail.length} salles\n• Réservées : ${rooms.filter(r=>r.status==="reserved").length}\n• Occupées : ${rooms.filter(r=>r.status==="occupied").length}`
  }
  // Best room for N people
  const capMatch = q.match(/(\d+)\s*(person|place|pers)/)
  if (capMatch) {
    const n = parseInt(capMatch[1])
    const suitable = avail.filter(r => r.capacity >= n).sort((a,b) => a.capacity - b.capacity)
    if (suitable.length === 0) {
      return `Aucune salle disponible pour ${n} personnes en ce moment`
    }
    return `Meilleures salles pour ${n} personnes :\n${suitable.slice(0,3).map(r=>`• ${r.code} — ${r.name} (${r.capacity} places) — ${r.building}`).join("\n")}`
  }
  // Stats users
  if (q.match(/étudiant|enseignant/)) {
    const stu = users.filter(u=>u.role==="student").length
    const tea = users.filter(u=>u.role==="teacher").length
    return `Statistiques utilisateurs :\n• Étudiants : ${stu}\n• Enseignants : ${tea}\n• Total : ${users.length}`
  }
  // Default
  return `Je peux vous aider sur :\n• Salles disponibles\n• Réservations en attente\n• Taux d'occupation\n• Meilleure salle par capacité`
}

function buildAIPrompt(user, rooms, reservations, users, lang) {
  const available = rooms.filter(r => r.status === "available")
  const pending   = reservations.filter(r => r.status === "pending")
  return `You are EduSpace AI, a professional embedded school management assistant.
ALWAYS reply in French.

CURRENT USER: ${user?.name} | Role: ${user?.role} | Department: ${user?.dept}
DATE: ${new Date().toLocaleDateString()}

=== LIVE SCHOOL DATA ===
ROOMS (${rooms.length} total):
- Available (${available.length}): ${available.map(r=>`${r.code} "${r.name}" [${r.capacity}p, ${r.type}]`).join(", ") || "None"}
- Reserved: ${rooms.filter(r=>r.status==="reserved").map(r=>r.code).join(", ") || "None"}
- Occupied: ${rooms.filter(r=>r.status==="occupied").map(r=>r.code).join(", ") || "None"}
- Occupancy: ${Math.round(((rooms.length-available.length)/rooms.length)*100)}%

FULL ROOM CATALOG:
${rooms.map(r=>`• ${r.code} | ${r.name} | ${r.building} Fl.${r.floor} | ${r.capacity}p | ${r.type} | ${r.equipment.slice(0,3).join(", ")} | STATUS: ${r.status}`).join("\n")}

PENDING RESERVATIONS (${pending.length}):
${pending.map(r=>{const rm=rooms.find(x=>x.id===r.roomId),ru=users.find(x=>x.id===r.userId);return `• ${rm?.code} "${rm?.name}" — ${r.date} ${r.from}-${r.to} — by ${ru?.name} — "${r.purpose}"`}).join("\n") || "None"}

USERS: ${users.filter(u=>u.role==="student").length} students, ${users.filter(u=>u.role==="teacher").length} teachers, ${users.length} total

INSTRUCTIONS:
- Provide precise, professional responses
- Use bullet points for lists
- Give specific room recommendations based on capacity/type needed
- For reservations: tell user to click on the room card
- Never invent data; only use information above
- Be concise but thorough`
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ATOMS & MICRO-COMPONENTS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function Spinner({size=16,color=D.blue}) {
  return (
    <div className="anim-spin" style={{
      width:size,height:size,
      border:`2px solid ${color}30`,
      borderTopColor:color,
      borderRadius:"50%",flexShrink:0
    }}/>
  )
}

function LiveDot({color=D.green}) {
  return (
    <div style={{position:"relative",width:8,height:8,flexShrink:0}}>
      <div style={{position:"absolute",inset:0,borderRadius:"50%",background:color,opacity:0.4}} className="anim-pulse"/>
      <div style={{position:"absolute",inset:"1px",borderRadius:"50%",background:color}}/>
    </div>
  )
}

function StatusBadge({status, t}) {
  const cfg = {
    available: {bg:D.greenG,  color:D.green,  border:`1px solid ${D.green}30`,  icon:"●", label:t.available},
    reserved:  {bg:D.amberG,  color:D.amber,  border:`1px solid ${D.amber}30`,  icon:"◉", label:t.reserved},
    occupied:  {bg:D.redG,    color:D.red,    border:`1px solid ${D.red}30`,    icon:"◎", label:t.occupied},
    confirmed: {bg:D.greenG,  color:D.green,  border:`1px solid ${D.green}30`,  icon:"✓", label:t.confirmed},
    pending:   {bg:D.amberG,  color:D.amber,  border:`1px solid ${D.amber}30`,  icon:"◷", label:t.pending},
    cancelled: {bg:D.redG,    color:D.red,    border:`1px solid ${D.red}30`,    icon:"✕", label:t.cancelled},
  }
  const c = cfg[status] || {bg:"rgba(100,116,139,0.1)",color:D.textSecondary,border:`1px solid ${D.border}`,icon:"?",label:status}
  return (
    <span className="tag" style={{background:c.bg, color:c.color, border:c.border, fontSize:11.5, fontWeight:600}}>
      {c.icon} {c.label}
    </span>
  )
}

function StatCard({icon, value, label, color, sub, trend, onClick}) {
  return (
    <div className="stat-card" onClick={onClick} style={{cursor:onClick?"pointer":"default"}}
      onMouseEnter={e=>onClick&&(e.currentTarget.style.borderColor="#2d4d7a")}
      onMouseLeave={e=>onClick&&(e.currentTarget.style.borderColor=D.border)}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
        {icon && <div style={{width:42,height:42,borderRadius:12,background:`${color}15`,border:`1px solid ${color}25`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>
          {icon}
        </div>}
        {trend != null && (
          <div style={{display:"flex",alignItems:"center",gap:3,padding:"3px 8px",borderRadius:6,background:trend>=0?D.greenG:D.redG,border:`1px solid ${trend>=0?D.green:D.red}25`}}>
            <span style={{fontSize:11,color:trend>=0?D.green:D.red,fontWeight:700}}>{trend>=0?"↑":"↓"} {Math.abs(trend)}%</span>
          </div>
        )}
      </div>
      <div style={{fontSize:32,fontWeight:800,color,letterSpacing:"-0.03em",marginBottom:4,lineHeight:1}}>{value}</div>
      <div style={{fontSize:13,color:D.textSecondary,fontWeight:500,marginBottom:sub?4:0}}>{label}</div>
      {sub && <div style={{fontSize:11,color:`${color}70`,fontFamily:"JetBrains Mono",fontWeight:500}}>{sub}</div>}
    </div>
  )
}

function ProgressBar({value, max, color, height=4}) {
  const pct = max > 0 ? Math.min(100, (value/max)*100) : 0
  return (
    <div style={{height,borderRadius:height,background:D.bgHov,overflow:"hidden"}}>
      <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${color},${color}cc)`,borderRadius:height,transition:"width 0.7s cubic-bezier(0.16,1,0.3,1)"}}/>
    </div>
  )
}

function Avatar({user, size=36}) {
  if (!user?.avatar) return null
  const color = ROLE_COLORS[user?.role] || D.textSecondary
  return (
    <div style={{width:size,height:size,borderRadius:size/3.5,background:ROLE_BG[user?.role]||D.bgEl,border:`1.5px solid ${color}35`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*0.55,flexShrink:0}}>
      {user?.avatar}
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// PROFESSIONAL 3D CAMPUS SCENE
// Features: realistic building, glass facade, landscaping,
//           animated sky, floating labels, smooth camera,
//           hover zoom, day/night atmosphere
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function Scene3D({ rooms, onRoomSelect }) {
  const mountRef = useRef(null)
  const S = useRef({
    renderer: null, scene: null, camera: null, raf: null,
    meshMap: {}, angle: 0, targetAngle: 0, zoom: 34, targetZoom: 34,
    drag: false, lastX: 0, blueOrb: null, clock: null,
    hoverRingMat: null, hoverRing: null,
  })

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const st = S.current

    // Clear any existing content
    while (mount.firstChild) {
      mount.removeChild(mount.firstChild)
    }

    try {
      const W = Math.max(mount.clientWidth || mount.offsetWidth || 800, 400)
      const H = Math.max(mount.clientHeight || mount.offsetHeight || 500, 300)

      // ── RENDERER ───────────────────────────────────────────────
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl2', {antialias:true})
              || canvas.getContext('webgl',  {antialias:true})
              || canvas.getContext('experimental-webgl', {antialias:true})
      if (!gl) {
        throw new Error('WebGL is not available on this browser or GPU')
      }

      const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias:true })
      renderer.setSize(W, H, false)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.35
      canvas.style.position = 'absolute'
      canvas.style.inset = '0'
      canvas.style.width = '100%'
      canvas.style.height = '100%'
      canvas.style.display = 'block'
      mount.appendChild(canvas)
      st.renderer = renderer

      const scene = new THREE.Scene()
      scene.background = new THREE.Color(0xc8e7ff)
      scene.fog = new THREE.Fog(0xc8e7ff, 40, 120)
    st.scene = scene

    const camera = new THREE.PerspectiveCamera(42, W/H, 0.2, 300)
    camera.position.set(0, 28, 36)
    camera.lookAt(0, 5, 0)
    st.camera = camera

    const clock = new THREE.Clock()
    st.clock = clock

    // ── LIGHTING ────────────────────────────────────────────────
    scene.add(new THREE.HemisphereLight(0xddeeff, 0xa8c8ff, 1.35))
    scene.add(new THREE.AmbientLight(0xffffff, 0.55))
    const sun = new THREE.DirectionalLight(0xfff7e0, 2.2)
    sun.position.set(35, 50, 25)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.near = 1; sun.shadow.camera.far = 130
    sun.shadow.camera.left = -40; sun.shadow.camera.right = 40
    sun.shadow.camera.top  = 40; sun.shadow.camera.bottom = -40
    sun.shadow.bias = -0.0005
    scene.add(sun)
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.42)
    fillLight.position.set(-20, 30, 30)
    scene.add(fillLight)
    const blueOrb = new THREE.PointLight(0xc8dfff, 4.2, 120)
    blueOrb.position.set(-25, 20, -18)
    scene.add(blueOrb)
    st.blueOrb = blueOrb
    const light1 = new THREE.PointLight(0xffd976, 2.2, 40)
    light1.position.set(0, 4, 17)
    scene.add(light1)
    const light2 = new THREE.PointLight(0x9ed7ff, 2, 45)
    light2.position.set(20, 14, 10)
    scene.add(light2)

    // Moving spotlight
    const spotLight = new THREE.SpotLight(0xffffff, 3, 50, Math.PI/6, 0.5, 2)
    spotLight.position.set(0, 25, 0)
    spotLight.target.position.set(0, 0, 0)
    spotLight.castShadow = true
    spotLight.shadow.mapSize.set(1024, 1024)
    scene.add(spotLight)
    scene.add(spotLight.target)
    st.spotLight = spotLight

    // ── MATERIALS ───────────────────────────────────────────────
    const MAT = {
      ground:   new THREE.MeshStandardMaterial({color:0x0b1220, roughness:0.92, metalness:0.08}),
      grass:    new THREE.MeshStandardMaterial({color:0x0a2318, roughness:0.98, metalness:0}),
      concrete: new THREE.MeshStandardMaterial({color:0x0e1e34, roughness:0.65, metalness:0.55}),
      darkMetal:new THREE.MeshStandardMaterial({color:0x080f1c, roughness:0.4,  metalness:0.85}),
      glass:    new THREE.MeshStandardMaterial({color:0x1a4a7a, emissive:0x0a2240, emissiveIntensity:0.35, roughness:0.05, metalness:0.95, transparent:true, opacity:0.68}),
      winGlow:  new THREE.MeshStandardMaterial({color:0xfff5dd, emissive:0xfff0cc, emissiveIntensity:0.55, transparent:true, opacity:0.16, roughness:1, metalness:0}),
      frame:    new THREE.MeshStandardMaterial({color:0x1a3050, roughness:0.3, metalness:0.9}),
      neonBlue: new THREE.MeshStandardMaterial({color:0x3b82f6, emissive:0x3b82f6, emissiveIntensity:3.5}),
      neonTeal: new THREE.MeshStandardMaterial({color:0x06b6d4, emissive:0x06b6d4, emissiveIntensity:3.5}),
      neonAmber:new THREE.MeshStandardMaterial({color:0xffb830, emissive:0xffb830, emissiveIntensity:3}),
      neonGreen:new THREE.MeshStandardMaterial({color:0x10b981, emissive:0x10b981, emissiveIntensity:3}),
      corridor: new THREE.MeshStandardMaterial({color:0x0d1a2e, roughness:0.8, metalness:0.3}),
      floor:    new THREE.MeshStandardMaterial({color:0x111d30, roughness:0.7, metalness:0.5}),
      admin:    new THREE.MeshStandardMaterial({color:0x1a2540, roughness:0.6, metalness:0.55}),
      toilet:   new THREE.MeshStandardMaterial({color:0x0e2030, roughness:0.5, metalness:0.4}),
      cafeteria:new THREE.MeshStandardMaterial({color:0x1a2a10, roughness:0.7, metalness:0.3}),
      lampPost: new THREE.MeshStandardMaterial({color:0x1a2a40, roughness:0.3, metalness:0.9}),
      trunkM:   new THREE.MeshStandardMaterial({color:0x1a1008, roughness:0.95}),
      foliage:  new THREE.MeshStandardMaterial({color:0x0a2e14, emissive:0x041208, emissiveIntensity:0.3, roughness:0.9}),
    }

    // ── GROUND ──────────────────────────────────────────────────
    const gnd = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), MAT.ground)
    gnd.rotation.x = -Math.PI/2; gnd.receiveShadow = true; scene.add(gnd)
    scene.add(new THREE.GridHelper(220, 110, 0x0d1e38, 0x0a1628))
    ;[[-22,0,20,32],[22,0,20,32],[0,22,50,12],[0,-24,50,12]].forEach(([x,z,w,d])=>{
      const g=new THREE.Mesh(new THREE.PlaneGeometry(w,d),MAT.grass)
      g.rotation.x=-Math.PI/2; g.position.set(x,0.01,z); g.receiveShadow=true; scene.add(g)
    })

    // Paths / campus alleys
    ;[[0,18,9,10],[0,-18,9,10],[-19,0,6,30],[19,0,6,30],[-10,0,40,4],[0,-3,4,28]].forEach(([x,z,w,d])=>{
      const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),MAT.floor)
      p.rotation.x=-Math.PI/2; p.position.set(x,0.02,z); p.receiveShadow=true; scene.add(p)
    })

    // ── HELPERS ─────────────────────────────────────────────────
    const box = (w,h,d,mat,x,y,z,castShadow=true) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat)
      m.position.set(x,y,z); if(castShadow){m.castShadow=true;m.receiveShadow=true}
      scene.add(m); return m
    }
    const neonStrip = (w,h,d,mat,x,y,z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat)
      m.position.set(x,y,z); scene.add(m); return m
    }
    const addGlassPanel = (px,pz,rotation=0) => {
      ;[1,2,3].forEach(fl => {
        ;[-8,-3,3,8].forEach(ox => {
          const panel = new THREE.Mesh(new THREE.PlaneGeometry(3.8,2.5), MAT.glass)
          panel.position.set(px+ox, fl*3.2-1.3, pz+0.06*(rotation?-1:1))
          panel.rotation.y = rotation
          scene.add(panel)
          const glow = new THREE.Mesh(new THREE.PlaneGeometry(3.4,2.1), MAT.winGlow)
          glow.position.set(px+ox, fl*3.2-1.3, pz+0.04*(rotation?-1:1))
          glow.rotation.y = rotation
          scene.add(glow)
        })
      })
    }
    const addNeonEdges = (cx,cz,bw,bd,floors=3) => {
      ;[0,...Array.from({length:floors},(_,i)=>(i+1)*3.2)].forEach(y=>{
        neonStrip(bw,0.05,0.05, MAT.neonBlue, cx, y, cz-bd/2)
        neonStrip(bw,0.05,0.05, MAT.neonBlue, cx, y, cz+bd/2)
      })
      ;[cx-bw/2,cx+bw/2].forEach(x=>{
        ;[cz-bd/2,cz+bd/2].forEach(z=>{
          neonStrip(0.05,floors*3.2,0.05, MAT.neonBlue, x,floors*3.2/2,z)
        })
      })
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // MAIN BUILDING — Bâtiment A  (centre)
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    box(28,0.5,22,MAT.darkMetal,0,0.25,0)
    box(26,9.6,1.2,MAT.concrete,0,4.8,-10.6)
    box(26,9.6,1.2,MAT.concrete,0,4.8, 10.6)
    ;[-13,13].forEach(x=>box(1.2,9.6,20,MAT.concrete,x,4.8,0))
    ;[[3.2,0x0a1d3a],[6.4,0x0c2040],[9.6,0x0d2548]].forEach(([y,c])=>{
      box(26.5,0.2,20.5,new THREE.MeshStandardMaterial({color:c,roughness:0.6,metalness:0.6}),0,y,0,false)
    })
    box(26.8,0.4,20.8,MAT.darkMetal,0,9.9,0)
    ;[-12.8,12.8].forEach(x=>box(0.3,0.75,20.8,MAT.concrete,x,10.4,0,false))
    ;[-10.3,10.3].forEach(z=>box(26.8,0.75,0.3,MAT.concrete,0,10.4,z,false))
    ;[-11,-5.5,0,5.5,11].forEach(x=>box(0.3,9.6,0.3,MAT.darkMetal,x,4.8,0))
    addGlassPanel(0,-10.6,Math.PI); addGlassPanel(0,10.6,0)
    addNeonEdges(0,0,26,20,3)
    // Entrance canopy
    box(10,0.25,4.5,MAT.darkMetal,0,3.6,12)
    ;[-4,0,4].forEach(x=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.14,3.4,10),MAT.darkMetal);c.position.set(x,1.8,14);c.castShadow=true;scene.add(c)})
    ;[-4,0,4].forEach(x=>neonStrip(0.06,0.06,0.06,MAT.neonTeal,x,3.6,14))

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // COULOIRS — inside building A (visible from above)
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // Ground floor corridor (central spine)
    ;[0.4,3.6,6.8].forEach(y=>{
      box(24,0.08,3,MAT.corridor,0,y,-0.5,false)
      neonStrip(24,0.03,0.03,MAT.neonTeal,0,y+0.06,-0.5)
    })

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // BÂTIMENT B — wing left (floor 2)
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const BX=-22, BZ=0, BW=12, BD=16, BH=6.6
    box(BW,0.4,BD,MAT.darkMetal,BX,0.2,BZ)
    box(BW,BH,1,MAT.concrete,BX,BH/2,BZ-BD/2)
    box(BW,BH,1,MAT.concrete,BX,BH/2,BZ+BD/2)
    ;[-BW/2-0.5,BW/2+0.5].forEach(x=>box(1,BH,BD+1,MAT.concrete,BX+x,BH/2,BZ))
    box(BW+1,0.2,BD+1,MAT.darkMetal,BX,BH,BZ)
    neonStrip(BW,0.05,0.05,MAT.neonBlue,BX,0,  BZ+BD/2)
    neonStrip(BW,0.05,0.05,MAT.neonBlue,BX,BH, BZ+BD/2)
    neonStrip(BW,0.05,0.05,MAT.neonBlue,BX,0,  BZ-BD/2)
    neonStrip(BW,0.05,0.05,MAT.neonBlue,BX,BH, BZ-BD/2)
    // Walkway bridge connecting to main building
    box(7,0.18,3,MAT.floor,-12,3.2,BZ,false)
    neonStrip(7,0.03,0.03,MAT.neonTeal,-12,3.3,BZ-1.4)
    neonStrip(7,0.03,0.03,MAT.neonTeal,-12,3.3,BZ+1.4)

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // BÂTIMENT C — wing right (floor 3)
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const CX=22, CZ=0, CW=14, CD=18, CH=9.6
    box(CW,0.4,CD,MAT.darkMetal,CX,0.2,CZ)
    box(CW,CH,1,MAT.concrete,CX,CH/2,CZ-CD/2)
    box(CW,CH,1,MAT.concrete,CX,CH/2,CZ+CD/2)
    ;[-CW/2-0.5,CW/2+0.5].forEach(x=>box(1,CH,CD,MAT.concrete,CX+x,CH/2,CZ))
    ;[0,3.2,6.4,9.6].forEach(y=>box(CW+1,0.2,CD+1,MAT.darkMetal,CX,y,CZ,false))
    ;[0,3.2,6.4,9.6].forEach(y=>{
      neonStrip(CW,0.05,0.05,y===0?MAT.neonTeal:MAT.neonBlue,CX,y,CZ+CD/2)
      neonStrip(CW,0.05,0.05,y===0?MAT.neonTeal:MAT.neonBlue,CX,y,CZ-CD/2)
    })
    ;[CX-CW/2,CX+CW/2].forEach(x=>[CZ-CD/2,CZ+CD/2].forEach(z=>neonStrip(0.05,CH,0.05,MAT.neonBlue,x,CH/2,z)))
    // Bridge to main
    box(7,0.18,3,MAT.floor,14,3.2,CZ,false)
    neonStrip(7,0.03,0.03,MAT.neonTeal,14,3.3,CZ-1.4)
    neonStrip(7,0.03,0.03,MAT.neonTeal,14,3.3,CZ+1.4)

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // ADMINISTRATION BLOCK — Bâtiment Adm (left side)
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const AX=-36, AZ=0, AW=10, AD=22, AH=5
    box(AW+1,0.4,AD+1,MAT.darkMetal,AX,0.2,AZ)
    box(AW,AH,1,MAT.admin,AX,AH/2,AZ-AD/2)
    box(AW,AH,1,MAT.admin,AX,AH/2,AZ+AD/2)
    ;[-AW/2,AW/2].forEach(x=>box(1,AH,AD,MAT.admin,AX+x,AH/2,AZ))
    box(AW+1,0.25,AD+1,MAT.darkMetal,AX,AH,AZ)
    neonStrip(AW,0.05,0.05,MAT.neonAmber,AX,0,  AZ+AD/2)
    neonStrip(AW,0.05,0.05,MAT.neonAmber,AX,AH, AZ+AD/2)
    neonStrip(AW,0.05,0.05,MAT.neonAmber,AX,0,  AZ-AD/2)
    neonStrip(AW,0.05,0.05,MAT.neonAmber,AX,AH, AZ-AD/2)
    ;[AX-AW/2,AX+AW/2].forEach(x=>[AZ-AD/2,AZ+AD/2].forEach(z=>neonStrip(0.05,AH,0.05,MAT.neonAmber,x,AH/2,z)))
    // "ADMINISTRATION" label strip
    neonStrip(AW,0.05,0.05,MAT.neonAmber,AX,AH+0.3,AZ)
    // Flagpole
    ;[-1,0,1].forEach((x,i)=>{
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.07,8,8),MAT.lampPost)
      pole.position.set(AX+x*1.8,4,AZ-AD/2-2); scene.add(pole)
      const flagM=new THREE.MeshStandardMaterial({color:[0x1a3a6a,0x10b981,0x3b82f6][i],emissive:[0x1a3a6a,0x10b981,0x3b82f6][i],emissiveIntensity:0.3,transparent:true,opacity:0.85,side:THREE.DoubleSide})
      const flag=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),flagM)
      flag.position.set(AX+x*1.8+0.8,7.5,AZ-AD/2-2)
      flag.userData.isFlag=true; flag.userData.baseX=AX+x*1.8+0.8; scene.add(flag)
    })
    // Bridge to main building
    box(10,0.18,2.5,MAT.floor,-30,2.6,AZ,false)
    neonStrip(10,0.03,0.03,MAT.neonAmber,-30,2.72,AZ-1.2)
    neonStrip(10,0.03,0.03,MAT.neonAmber,-30,2.72,AZ+1.2)

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // CAFÉTÉRIA + BUVETTE — south wing
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const CAFX=0, CAFZ=28, CAFW=26, CAFD=10, CAFH=4
    box(CAFW,0.4,CAFD,MAT.darkMetal,CAFX,0.2,CAFZ)
    box(CAFW,CAFH,1,MAT.cafeteria,CAFX,CAFH/2,CAFZ-CAFD/2)
    box(CAFW,CAFH,1,MAT.cafeteria,CAFX,CAFH/2,CAFZ+CAFD/2)
    ;[-CAFW/2,CAFW/2].forEach(x=>box(1,CAFH,CAFD,MAT.cafeteria,CAFX+x,CAFH/2,CAFZ))
    box(CAFW+1,0.2,CAFD+1,MAT.darkMetal,CAFX,CAFH,CAFZ)
    neonStrip(CAFW,0.05,0.05,MAT.neonGreen,CAFX,0,   CAFZ+CAFD/2)
    neonStrip(CAFW,0.05,0.05,MAT.neonGreen,CAFX,CAFH,CAFZ+CAFD/2)
    neonStrip(CAFW,0.05,0.05,MAT.neonGreen,CAFX,0,   CAFZ-CAFD/2)
    neonStrip(CAFW,0.05,0.05,MAT.neonGreen,CAFX,CAFH,CAFZ-CAFD/2)
    // Glass front (cafeteria is open/transparent)
    ;[-9,-3,3,9].forEach(x=>{
      const gp=new THREE.Mesh(new THREE.PlaneGeometry(4.5,3.2),MAT.glass)
      gp.position.set(CAFX+x,CAFH/2,CAFZ-CAFD/2-0.05); gp.rotation.y=Math.PI; scene.add(gp)
    })
    // Terrace
    box(12,0.12,5,MAT.floor,CAFX,0.06,CAFZ+CAFD/2+2.5,false)
    ;[-5,-2,2,5].forEach(x=>{const u=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,1.8,6),MAT.lampPost);u.position.set(CAFX+x,0.9,CAFZ+CAFD/2+5);scene.add(u)})
    // Path to main building
    box(3,0.1,15,MAT.floor,CAFX,0.05,CAFZ-CAFD/2-8,false)
    neonStrip(3,0.03,0.03,MAT.neonGreen,CAFX,0.07,CAFZ-CAFD/2-1)

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // GYMNASE — east block
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const GX=28, GZ=20, GW=16, GD=22, GH=8
    box(GW,0.4,GD,MAT.darkMetal,GX,0.2,GZ)
    box(GW,GH,1,MAT.concrete,GX,GH/2,GZ-GD/2)
    box(GW,GH,1,MAT.concrete,GX,GH/2,GZ+GD/2)
    ;[-GW/2,GW/2].forEach(x=>box(1,GH,GD,MAT.concrete,GX+x,GH/2,GZ))
    box(GW+1,0.3,GD+1,MAT.darkMetal,GX,GH+0.15,GZ)
    // Skylight effect on roof
    const roofGlow=new THREE.Mesh(new THREE.PlaneGeometry(10,14),new THREE.MeshStandardMaterial({color:0x1a4a7a,emissive:0x061830,emissiveIntensity:0.8,transparent:true,opacity:0.5}))
    roofGlow.rotation.x=-Math.PI/2; roofGlow.position.set(GX,GH+0.4,GZ); scene.add(roofGlow)
    ;[0,GH].forEach(y=>{
      neonStrip(GW,0.05,0.05,MAT.neonBlue,GX,y,GZ+GD/2)
      neonStrip(GW,0.05,0.05,MAT.neonBlue,GX,y,GZ-GD/2)
    })
    // Bridge to main
    box(6,0.18,2.5,MAT.floor,16,2.6,4,false)

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // TOILETTES BLOCKS — small pods on sides
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    ;[[14,-4,'WC-A'],[14,4,'WC-B'],[25,9,'WC-C'],[25,12,'WC-D']].forEach(([tx,tz,code])=>{
      const ww=4,wh=3.2,wd=3.5
      box(ww,0.2,wd,MAT.darkMetal,tx,0.1,tz,false)
      box(ww,wh,wd,MAT.toilet,tx,wh/2+0.2,tz)
      box(ww+0.2,0.15,wd+0.2,MAT.darkMetal,tx,wh+0.2,tz)
      neonStrip(ww,0.04,0.04,MAT.neonTeal,tx,wh+0.2,tz+wd/2)
      neonStrip(ww,0.04,0.04,MAT.neonTeal,tx,wh+0.2,tz-wd/2)
      // WC sign
      const signM=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xaaaaff,emissiveIntensity:1})
      const sign=new THREE.Mesh(new THREE.PlaneGeometry(0.8,0.4),signM)
      sign.position.set(tx,wh-0.4,tz+wd/2+0.05); scene.add(sign)
    })

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // BIBLIOTHÈQUE — north east
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const BIX=22,BIZ=-18,BIW=16,BID=12,BIH=5
    box(BIW,0.4,BID,MAT.darkMetal,BIX,0.2,BIZ)
    ;[BIZ-BID/2,BIZ+BID/2].forEach(z=>box(BIW,BIH,1,MAT.concrete,BIX,BIH/2,z))
    ;[-BIW/2,BIW/2].forEach(x=>box(1,BIH,BID,MAT.concrete,BIX+x,BIH/2,BIZ))
    box(BIW+1,0.2,BID+1,MAT.darkMetal,BIX,BIH,BIZ)
    neonStrip(BIW,0.05,0.05,MAT.neonBlue,BIX,0,  BIZ+BID/2)
    neonStrip(BIW,0.05,0.05,MAT.neonBlue,BIX,BIH,BIZ+BID/2)
    neonStrip(BIW,0.05,0.05,MAT.neonBlue,BIX,0,  BIZ-BID/2)
    neonStrip(BIW,0.05,0.05,MAT.neonBlue,BIX,BIH,BIZ-BID/2)
    // Full glass facade
    ;[1,2].forEach(fl=>{;[-5,0,5].forEach(ox=>{
      const gp=new THREE.Mesh(new THREE.PlaneGeometry(4,2.8),MAT.glass)
      gp.position.set(BIX+ox,fl*BIH/2,BIZ-BID/2-0.06);gp.rotation.y=Math.PI;scene.add(gp)
    })})

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // LANDSCAPING — trees, lamps, benches
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const makeTree=(x,z,h=5,r=2)=>{
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.22,h*0.32,7),MAT.trunkM)
      trunk.position.set(x,h*0.16,z); trunk.castShadow=true; scene.add(trunk)
      ;[0.68,0.52,0.38].forEach((s,i)=>{
        const cone=new THREE.Mesh(new THREE.ConeGeometry(r*s,h*0.42,7),MAT.foliage)
        cone.position.set(x,h*0.3+i*h*0.2,z); cone.castShadow=true; scene.add(cone)
      })
    }
    const makeLamp=(x,z)=>{
      const p=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.08,5.5,8),MAT.lampPost)
      p.position.set(x,2.75,z); scene.add(p)
      const hd=new THREE.Mesh(new THREE.SphereGeometry(0.2,8,8),new THREE.MeshStandardMaterial({color:0xfff8e0,emissive:0xfff8e0,emissiveIntensity:2.5,transparent:true,opacity:0.9}))
      hd.position.set(x,5.6,z); scene.add(hd)
      const lampLight = new THREE.PointLight(0xfff5cc, 1.1, 13)
      lampLight.position.set(x, 5.5, z)
      scene.add(lampLight)
    }
    ;[-16,-10,-4,4,10,16].forEach(x=>{makeTree(x,17,5.5,2.2);makeTree(x,-17,5.5,2.2)})
    ;[-14,-7,0,7,14].forEach(z=>{makeTree(-21,z,6,2.5);makeTree(21,z,6,2.5)})
    ;[-30,-20].forEach(z=>makeTree(-36+z*0.15,z,5,2))
    ;[-12,0,12].forEach(x=>{makeLamp(x,15);makeLamp(x,-15)})
    ;[-20,20].forEach(z=>{makeLamp(-14,z);makeLamp(14,z)})
    makeLamp(-36,10); makeLamp(-36,-10); makeLamp(0,22); makeLamp(16,28)
    // Benches
    const benchM=new THREE.MeshStandardMaterial({color:0x0f1e30,roughness:0.7,metalness:0.5})
    ;[[-8,15],[8,15],[-8,-15],[8,-15],[0,24],[-38,0],[-38,8]].forEach(([x,z])=>{
      const s=new THREE.Mesh(new THREE.BoxGeometry(2.2,0.12,0.6),benchM)
      s.position.set(x,0.45,z); scene.add(s)
      ;[-0.8,0.8].forEach(lx=>{const l=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.44,0.55),benchM);l.position.set(x+lx,0.22,z);scene.add(l)})
    })
    // Stars
    const sPos=new Float32Array(1000*3)
    for(let i=0;i<1000;i++){const th=Math.random()*Math.PI*2,ph=Math.acos(2*Math.random()-1),r=130+Math.random()*50;sPos[i*3]=r*Math.sin(ph)*Math.cos(th);sPos[i*3+1]=Math.abs(r*Math.cos(ph))+5;sPos[i*3+2]=r*Math.sin(ph)*Math.sin(th)}
    const sGeo=new THREE.BufferGeometry();sGeo.setAttribute("position",new THREE.Float32BufferAttribute(sPos,3))
    scene.add(new THREE.Points(sGeo,new THREE.PointsMaterial({color:0xaac8ff,size:0.12,sizeAttenuation:true,transparent:true,opacity:0.45})))
    // Dust
    const dCount=300, dPos=new Float32Array(dCount*3)
    for(let i=0;i<dCount;i++){dPos[i*3]=(Math.random()-.5)*60;dPos[i*3+1]=Math.random()*18+1;dPos[i*3+2]=(Math.random()-.5)*60}
    const dGeo=new THREE.BufferGeometry();dGeo.setAttribute("position",new THREE.Float32BufferAttribute(dPos,3))
    const dustMesh=new THREE.Points(dGeo,new THREE.PointsMaterial({color:0x6090c0,size:0.06,sizeAttenuation:true,transparent:true,opacity:0.18}))
    scene.add(dustMesh)

    // Floating orbs
    const orbCount = 8
    const orbs = []
    for(let i=0; i<orbCount; i++){
      const orbGeo = new THREE.SphereGeometry(0.3, 16, 16)
      const orbMat = new THREE.MeshStandardMaterial({color: [0x3b82f6, 0x06b6d4, 0x10b981, 0xf59e0b][i%4], emissive: [0x3b82f6, 0x06b6d4, 0x10b981, 0xf59e0b][i%4], emissiveIntensity: 0.8, transparent: true, opacity: 0.7})
      const orb = new THREE.Mesh(orbGeo, orbMat)
      orb.position.set((Math.random()-0.5)*80, 8 + Math.random()*12, (Math.random()-0.5)*80)
      orb.userData.speed = {x: (Math.random()-0.5)*0.02, y: (Math.random()-0.5)*0.01, z: (Math.random()-0.5)*0.02}
      scene.add(orb)
      orbs.push(orb)
    }
    st.orbs = orbs

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // ROOM PODS — interactive reserved spaces
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const TYPE_MAT_COLOR = {
      classroom:   [0x3b82f6, 0x1e40af],
      lab:         [0xa855f7, 0x6d28d9],
      seminar:     [0x06b6d4, 0x0e7490],
      amphitheater:[0xef4444, 0x991b1b],
      library:     [0xf59e0b, 0xb45309],
      conference:  [0x10b981, 0x065f46],
      sport:       [0xf97316, 0xc2410c],
      cafeteria:   [0x84cc16, 0x4d7c0f],
      admin:       [0xfbbf24, 0x92400e],
      medical:     [0xfb7185, 0x9f1239],
      corridor:    [0x64748b, 0x334155],
      toilet:      [0x22d3ee, 0x0e7490],
    }
    const allClickable = []

    rooms.forEach(room => {
      const isAvail = room.status === "available"
      const isResv  = room.status === "reserved"
      const isPend  = room.status === "pending"
      const sc      = isAvail ? 0x10b981 : isResv ? 0xef4444 : isPend ? 0xfbbf24 : 0xef4444
      const [typeColorLight] = TYPE_MAT_COLOR[room.type] || [0x3b82f6, 0x1d4ed8]

      const flY = room.floor === 0 ? 0.4 : room.floor === 2 ? 3.4 : room.floor === 3 ? 6.6 : 0.4
      const isBig = room.capacity > 100
      const isTiny = room.capacity === 0 || room.type === "toilet" || room.type === "corridor"
      const w = isBig ? 4.5 : isTiny ? 1.8 : 2.6
      const h = isBig ? 2.7 : isTiny ? 1.4 : 2.4
      const d = isBig ? 4.0 : isTiny ? 1.8 : 2.4

      const geo = new THREE.BoxGeometry(w, h, d)
      const mat = new THREE.MeshStandardMaterial({
        color:     new THREE.Color(typeColorLight).multiplyScalar(0.5),
        emissive:  new THREE.Color(sc),
        emissiveIntensity: 0.12,
        roughness: 0.15, metalness: 0.82,
        transparent:true, opacity: 0.88,
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.set(room.posX, flY + h/2, room.posZ)
      mesh.castShadow = true; mesh.receiveShadow = true
      mesh.userData = { room, mat, baseY: flY + h/2 }
      scene.add(mesh)
      allClickable.push(mesh)

      // Wireframe edges
      const edgeMat = new THREE.LineBasicMaterial({ color: sc, transparent:true, opacity:0.5 })
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat)
      edges.position.copy(mesh.position); scene.add(edges)

      // Glow ring under pod
      const ringGeo = new THREE.RingGeometry(w*0.55, w*0.65, 32)
      const ringMat = new THREE.MeshStandardMaterial({ color:sc, emissive:sc, emissiveIntensity:2, transparent:true, opacity:0.35, side:THREE.DoubleSide })
      const ring = new THREE.Mesh(ringGeo, ringMat)
      ring.rotation.x = -Math.PI/2; ring.position.set(mesh.position.x, flY+0.02, mesh.position.z)
      scene.add(ring)

      // Point glow light
      const glow = new THREE.PointLight(sc, 0.9, 6)
      glow.position.copy(mesh.position); scene.add(glow)

      st.meshMap[room.id] = { mesh, mat, edgeMat, ringMat, ring, glow }

      // Room label (HTML overlay)
      const label = document.createElement('div')
      label.textContent = room.name.toUpperCase()
      label.style.cssText = `
        position: absolute;
        color: #f1f5f9;
        font-size: 10px;
        font-weight: 600;
        font-family: 'Inter', sans-serif;
        text-shadow: 0 0 4px rgba(0,0,0,0.8), 0 0 8px rgba(0,0,0,0.6);
        pointer-events: none;
        white-space: nowrap;
        z-index: 100;
        opacity: 0;
        transition: opacity 0.2s ease;
      `
      mount.appendChild(label)
      st.meshMap[room.id].label = label
    })

    // ── Selection hover ring ──────────────────────────────
    const hRingGeo = new THREE.RingGeometry(2.5, 2.85, 48)
    const hRingMat = new THREE.MeshStandardMaterial({ color:0x60a5fa, emissive:0x3b82f6, emissiveIntensity:2.5, transparent:true, opacity:0, side:THREE.DoubleSide })
    const hRing = new THREE.Mesh(hRingGeo, hRingMat)
    hRing.rotation.x = -Math.PI/2; hRing.position.y = 0.06; scene.add(hRing)
    st.hoverRingMat = hRingMat; st.hoverRing = hRing

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // EVENTS
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const raycaster = new THREE.Raycaster()
    const mouse = new THREE.Vector2()
    let hoveredMesh = null

    const ndc = (cx,cy) => {
      const r = mount.getBoundingClientRect()
      mouse.x = ((cx-r.left)/r.width)*2-1
      mouse.y = -((cy-r.top)/r.height)*2+1
    }
    const onMD = e => { st.drag=false; st.lastX=e.clientX }
    const onMM = e => {
      if(e.buttons===1){ st.targetAngle+=(e.clientX-st.lastX)*0.006; st.lastX=e.clientX; st.drag=true }
      ndc(e.clientX,e.clientY); raycaster.setFromCamera(mouse,camera)
      const hits = raycaster.intersectObjects(allClickable)

      // Hide previous hovered label
      if(hoveredMesh && hoveredMesh!==hits[0]?.object) {
        hoveredMesh.material.emissiveIntensity=0.12
        // Find and hide the label for the previously hovered mesh
        Object.values(st.meshMap).forEach(({mesh, label}) => {
          if(mesh === hoveredMesh && label) label.style.opacity = '0'
        })
      }

      if(hits.length){
        hoveredMesh=hits[0].object; hoveredMesh.material.emissiveIntensity=0.75; hRingMat.opacity=0.6;
        hRing.position.x=hoveredMesh.position.x; hRing.position.z=hoveredMesh.position.z;
        hRing.position.y=hoveredMesh.position.y-hoveredMesh.geometry.parameters.height/2+0.04;
        mount.style.cursor="pointer"

        // Show label for hovered mesh
        Object.values(st.meshMap).forEach(({mesh, label}) => {
          if(mesh === hoveredMesh && label) label.style.opacity = '1'
        })
      }
      else {
        hoveredMesh=null; hRingMat.opacity=0; mount.style.cursor="grab"
        // Hide all labels when not hovering
        Object.values(st.meshMap).forEach(({label}) => {
          if(label) label.style.opacity = '0'
        })
      }
    }
    const onMU = e => {
      if(!st.drag){ ndc(e.clientX,e.clientY); raycaster.setFromCamera(mouse,camera); const hits=raycaster.intersectObjects(allClickable); if(hits.length&&hits[0].object.userData.room) onRoomSelect(hits[0].object.userData.room) }
    }
    const onW  = e => { st.targetZoom=Math.max(14,Math.min(55,st.targetZoom+e.deltaY*0.045)) }
    const onMouseOut = e => {
      if(hoveredMesh) {
        hoveredMesh.material.emissiveIntensity=0.12
        hoveredMesh = null
        hRingMat.opacity=0
        mount.style.cursor="grab"
        // Hide all labels when mouse leaves 3D area
        Object.values(st.meshMap).forEach(({label}) => {
          if(label) label.style.opacity = '0'
        })
      }
    }
    const onTS = e => { st.drag=false; st.lastX=e.touches[0]?.clientX||0 }
    const onTM = e => { if(e.touches.length===1){ st.targetAngle+=(e.touches[0].clientX-st.lastX)*0.006; st.lastX=e.touches[0].clientX; st.drag=true } }
    const onTE = e => { if(!st.drag&&e.changedTouches.length){ const t=e.changedTouches[0]; ndc(t.clientX,t.clientY); raycaster.setFromCamera(mouse,camera); const h=raycaster.intersectObjects(allClickable); if(h.length&&h[0].object.userData.room)onRoomSelect(h[0].object.userData.room) } }

    mount.addEventListener("mousedown",onMD); mount.addEventListener("mousemove",onMM); mount.addEventListener("mouseup",onMU)
    mount.addEventListener("wheel",onW,{passive:true}); mount.addEventListener("mouseout",onMouseOut); mount.addEventListener("touchstart",onTS,{passive:true}); mount.addEventListener("touchmove",onTM,{passive:true}); mount.addEventListener("touchend",onTE,{passive:true})

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // ANIMATION
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const animate = () => {
      st.raf = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()
      if(!st.drag) st.targetAngle+=0.0022
      st.angle += (st.targetAngle-st.angle)*0.06
      st.zoom  += (st.targetZoom -st.zoom )*0.08
      const R = st.zoom
      camera.position.x = Math.sin(st.angle)*R
      camera.position.z = Math.cos(st.angle)*R
      camera.position.y = R*0.70+Math.sin(t*0.18)*1.8
      camera.lookAt(0,5,0)

      Object.values(st.meshMap).forEach(({mesh,mat,glow,ring,ringMat})=>{
        const isAvail = mesh.userData.room?.status==="available"
        const pulse = Math.sin(t*2.5+mesh.position.x*0.4)*0.5+0.5
        if(isAvail){ mat.emissiveIntensity=0.1+pulse*0.18; glow.intensity=0.6+pulse*0.7; ringMat.opacity=0.12+pulse*0.22; mesh.position.y=mesh.userData.baseY+Math.sin(t*1.3+mesh.position.x)*0.04; ring.position.y=mesh.position.y-mesh.geometry.parameters.height/2+0.02 }
        else { mat.emissiveIntensity=0.12; glow.intensity=0.35; ringMat.opacity=0.06 }
      })
      if(hRingMat.opacity>0){ hRingMat.opacity=0.38+Math.sin(t*4)*0.22; hRing.rotation.z=t*0.9 }

      // Update room label positions
      Object.values(st.meshMap).forEach(({mesh, label}) => {
        if (label) {
          const worldPos = new THREE.Vector3()
          mesh.getWorldPosition(worldPos)
          worldPos.y += mesh.geometry.parameters.height / 2 + 0.8 // Position above the room
          const screenPos = worldPos.clone()
          screenPos.project(camera)
          const x = (screenPos.x * 0.5 + 0.5) * mount.clientWidth
          const y = (-screenPos.y * 0.5 + 0.5) * mount.clientHeight
          label.style.left = `${x}px`
          label.style.top = `${y}px`
          label.style.transform = 'translate(-50%, -100%)'
        }
      })

      blueOrb.position.x=Math.sin(t*0.25)*30; blueOrb.position.z=Math.cos(t*0.25)*30; blueOrb.intensity=4+Math.sin(t*0.7)*1.5
      // Moving spotlight
      st.spotLight.position.x = Math.sin(t * 0.1) * 30
      st.spotLight.position.z = Math.cos(t * 0.1) * 30
      st.spotLight.target.position.x = Math.sin(t * 0.1 + Math.PI) * 10
      st.spotLight.target.position.z = Math.cos(t * 0.1 + Math.PI) * 10
      // Dust drift
      const dpa = dustMesh.geometry.attributes.position
      for(let i=0;i<dCount;i++){ dpa.array[i*3+1]+=0.003; if(dpa.array[i*3+1]>20)dpa.array[i*3+1]=0.5; dpa.array[i*3]+=Math.sin(t*0.3+i)*0.002 }
      dpa.needsUpdate=true
      // Flags wave
      scene.traverse(obj=>{if(obj.userData.isFlag){obj.position.x=obj.userData.baseX+Math.sin(t*2.5)*0.28; obj.rotation.z=Math.sin(t*2.5)*0.06}})
      // Floating orbs
      st.orbs.forEach((orb, i) => {
        orb.position.x += orb.userData.speed.x
        orb.position.y += orb.userData.speed.y
        orb.position.z += orb.userData.speed.z
        if (orb.position.x > 40 || orb.position.x < -40) orb.userData.speed.x *= -1
        if (orb.position.y > 25 || orb.position.y < 5) orb.userData.speed.y *= -1
        if (orb.position.z > 40 || orb.position.z < -40) orb.userData.speed.z *= -1
        orb.rotation.x += 0.01
        orb.rotation.y += 0.015
      })
      renderer.render(scene,camera)
    }
    animate()

    const onR=()=>{const w=mount.clientWidth,h=mount.clientHeight;if(w&&h){camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}}
    onR() // Initial resize
    window.addEventListener("resize",onR)
    return()=>{
      cancelAnimationFrame(st.raf)
      mount.removeEventListener("mousedown",onMD); mount.removeEventListener("mousemove",onMM); mount.removeEventListener("mouseup",onMU)
      mount.removeEventListener("wheel",onW); mount.removeEventListener("mouseout",onMouseOut); mount.removeEventListener("touchstart",onTS); mount.removeEventListener("touchmove",onTM); mount.removeEventListener("touchend",onTE)
      window.removeEventListener("resize",onR)
      // Remove room labels
      Object.values(st.meshMap).forEach(({label}) => {
        if (label && mount.contains(label)) mount.removeChild(label)
      })
      renderer.dispose()
      if(mount.contains(renderer.domElement))mount.removeChild(renderer.domElement)
    }
  } catch (error) {
      console.error('3D Scene initialization failed:', error)
      const errorMessage = String(error?.message || error || 'Unknown error during 3D initialization')
      const errorDiv = document.createElement('div')
      errorDiv.style.cssText = `
        width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center;
        background: #070f1f; color: #f8fafc; font-family: Inter, sans-serif; text-align: center; padding: 20px;
        border-radius: 16px;
      `
      errorDiv.innerHTML = `
        <div style="font-size: 48px; margin-bottom: 16px;"></div>
        <div style="font-size: 18px; font-weight: 700; margin-bottom: 8px;">3D Visualization Unavailable</div>
        <div style="font-size: 14px; color: #94a3b8; max-width: 320px; margin-bottom: 14px;">${errorMessage}</div>
        <div style="font-size: 13px; color: #cbd5e1; max-width: 320px;">Try a desktop browser with WebGL enabled or update your graphics drivers.</div>
      `
      mount.appendChild(errorDiv)
    }
  },[]) // eslint-disable-line

  // Live color updates
  useEffect(()=>{
    rooms.forEach(room=>{
      const e=S.current.meshMap[room.id]; if(!e)return
      const sc=room.status==="available"?0x10b981:room.status==="reserved"?0xef4444:room.status==="pending"?0xfbbf24:0xef4444
      e.mat.emissive.setHex(sc); e.edgeMat.color.setHex(sc); e.ringMat.color.setHex(sc); e.ringMat.emissive?.setHex(sc); e.glow.color.setHex(sc); e.mesh.userData.room=room
    })
  },[rooms])

  return(
    <div ref={mountRef} style={{width:"100%",height:"100%",cursor:"grab",position:"relative",overflow:"hidden",borderRadius:16}}>
      <div style={{position:"absolute",bottom:14,right:16,zIndex:5,pointerEvents:"none",background:"rgba(245,245,245,0.78)",backdropFilter:"blur(10px)",border:"1px solid rgba(0,0,0,0.2)",borderRadius:10,padding:"6px 18px",display:"flex",gap:18,alignItems:"center"}}>
        {[[" DRAG","Rotate"],["⇕ SCROLL","Zoom"],["● CLICK","Info / Réserver"]].map(([ic,lb])=>(
          <div key={lb} style={{display:"flex",alignItems:"center",gap:5}}>
            <span style={{color:"#ffffff",fontSize:10,fontWeight:800,fontFamily:"JetBrains Mono"}}>{ic}</span>
            <span style={{color:"#475569",fontSize:9,fontWeight:500,letterSpacing:"0.06em"}}>{lb}</span>
          </div>
        ))}
      </div>
      <div style={{position:"absolute",top:14,left:16,zIndex:5,pointerEvents:"none",background:"rgba(5,9,20,0.78)",backdropFilter:"blur(10px)",border:"1px solid rgba(16,185,129,0.25)",borderRadius:8,padding:"5px 12px",display:"flex",alignItems:"center",gap:6}}>
        <div style={{width:6,height:6,borderRadius:"50%",background:"#10b981",boxShadow:"0 0 6px #10b981",animation:"anim-pulse 2s ease infinite"}}/>
        <span style={{color:"#10b981",fontSize:9,fontWeight:700,fontFamily:"JetBrains Mono",letterSpacing:"0.1em"}}>CAMPUS 3D LIVE</span>
      </div>
      <div style={{position:"absolute",top:14,right:16,zIndex:5,pointerEvents:"none",display:"flex",flexDirection:"column",gap:4}}>
        {[["","Salles de cours"],["","Laboratoires"],["","Admin / Café"],["","Autres espaces"]].map(([ic,lb])=>(
          <div key={lb} style={{display:"flex",alignItems:"center",gap:5,background:"rgba(5,9,20,0.72)",backdropFilter:"blur(8px)",borderRadius:6,padding:"3px 9px",border:"1px solid rgba(30,58,95,0.6)"}}>
            <span style={{fontSize:10}}>{ic}</span>
            <span style={{color:"#64748b",fontSize:9,fontWeight:500}}>{lb}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function ChatBot({user, rooms, reservations, users, t, lang, onClose}) {
  const isRTL = lang === "ar"
  const [messages, setMessages] = useState([
    {role:"assistant", content:t.aiGreeting, hints:t.aiHints, ts: new Date()}
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const endRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({behavior:"smooth"}) }, [messages])

  const sendMessage = useCallback(async (text) => {
    const msg = (text || input).trim()
    if (!msg || loading) return
    setInput("")
    const userMsg = {role:"user", content:msg, ts:new Date()}
    setMessages(prev => [...prev, userMsg])
    setLoading(true)
    const newHist = [...history, {role:"user", content:msg}]
    try {
      // Use local AI fallback instead of API
      const reply = localAnswer(msg, rooms, reservations, users, lang)
      const aiMsg = {role:"assistant", content:reply, ts:new Date()}
      setMessages(prev => [...prev, aiMsg])
      setHistory([...newHist, {role:"assistant", content:reply}])
    } catch {
      setMessages(prev => [...prev, {role:"assistant", content:t.apiError, isError:true, ts:new Date()}])
    }
    setLoading(false)
    setTimeout(() => inputRef.current?.focus(), 80)
  }, [input, loading, history, user, rooms, reservations, users, lang, t])

  const formatTime = (date) => date?.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})

  return (
    <div className="anim-slideRight" style={{
      position:"fixed", [isRTL?"left":"right"]:20, bottom:24,
      width:380, height:580,
      display:"flex", flexDirection:"column",
      borderRadius:20, overflow:"hidden", zIndex:500,
      background:D.bgCard,
      border:`1px solid ${D.borderM}`,
      boxShadow:`0 32px 100px rgba(255,255,255,0.85), 0 0 0 1px rgba(0,0,0,0.15), 0 0 60px rgba(0,0,0,0.06)`,
    }}>
      {/* Header */}
      <div style={{
        padding:"14px 18px", flexShrink:0,
        background:`linear-gradient(135deg, #eeeeee, #f5f5f5)`,
        borderBottom:`1px solid ${D.border}`,
        display:"flex", alignItems:"center", gap:12,
      }}>
        <div style={{position:"relative"}}>
          <div style={{
            width:40,height:40,borderRadius:12,
            background:`linear-gradient(135deg, ${D.blueGlow}, rgba(139,92,246,0.15))`,
            border:`1px solid rgba(0,0,0,0.3)`,
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:20
          }}></div>
          <div style={{position:"absolute",bottom:0,right:0,width:10,height:10,borderRadius:"50%",background:D.green,border:`2px solid ${D.bgCard}`,boxShadow:`0 0 6px ${D.green}`}}/>
        </div>
        <div style={{flex:1}}>
          <div style={{fontWeight:700,fontSize:14,color:D.textPrimary,letterSpacing:"-0.01em"}}>{t.aiName}</div>
          <div style={{fontSize:11,color:D.green,display:"flex",alignItems:"center",gap:5,marginTop:2}}>
            <LiveDot color={D.green}/>
            <span style={{fontFamily:"JetBrains Mono",fontWeight:500}}>Online · Claude AI</span>
          </div>
        </div>
        <button className="btn" onClick={onClose} style={{
          color:D.textMuted,background:D.bgEl,border:`1px solid ${D.border}`,
          borderRadius:8,width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14
        }}>✕</button>
      </div>

      {/* Messages */}
      <div dir={isRTL?"rtl":"ltr"} className={`custom-scroll ${isRTL?"ar":""}`} style={{
        flex:1, overflowY:"auto", padding:"16px",
        display:"flex", flexDirection:"column", gap:14,
      }}>
        {messages.map((msg, idx) => {
          const isAI = msg.role === "assistant"
          const rColor = ROLE_COLORS[user?.role] || D.textSecondary
          return (
            <div key={idx} className="anim-slide-up" style={{
              display:"flex", flexDirection:"column",
              alignItems: isAI ? (isRTL?"flex-end":"flex-start") : (isRTL?"flex-start":"flex-end"),
              gap:6
            }}>
              <div style={{
                display:"flex", alignItems:"flex-end", gap:8,
                flexDirection: isAI ? (isRTL?"row-reverse":"row") : (isRTL?"row":"row-reverse")
              }}>
                <div style={{
                  width:28,height:28,borderRadius:8,flexShrink:0,
                  display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,
                  background: isAI ? D.blueGlow : ROLE_BG[user?.role]||D.bgEl,
                  border: `1px solid ${isAI ? D.blue+"35" : rColor+"35"}`,
                }}>
                  {isAI ? "" : (user?.avatar || ROLE_ICONS[user?.role] || "👤")}
                </div>
                <div style={{
                  maxWidth:"78%",
                  padding:"10px 14px",
                  borderRadius: isAI
                    ? (isRTL?"14px 2px 14px 14px":"2px 14px 14px 14px")
                    : (isRTL?"2px 14px 14px 14px":"14px 2px 14px 14px"),
                  background: isAI ? D.bgEl : `linear-gradient(135deg, ${D.blue}, ${D.blueD})`,
                  border: isAI ? `1px solid ${D.border}` : "none",
                  color: msg.isError ? D.red : D.textPrimary,
                  fontSize:13.5, lineHeight:1.65,
                  whiteSpace:"pre-wrap", wordBreak:"break-word",
                  boxShadow: isAI ? "none" : `0 4px 16px rgba(0,0,0,0.3)`,
                }}>
                  {msg.content}
                </div>
              </div>
              {msg.hints && (
                <div style={{
                  display:"flex",flexWrap:"wrap",gap:5,
                  paddingLeft: isRTL?0:(isAI?36:0),
                  paddingRight: isRTL?(isAI?36:0):0,
                }}>
                  {msg.hints.map((hint, hi) => (
                    <button key={hi} className="btn" onClick={() => sendMessage(hint)} style={{
                      padding:"5px 12px", borderRadius:20, fontSize:11.5, fontWeight:500,
                      background:D.bgEl, border:`1px solid ${D.borderM}`,
                      color:D.textSecondary, transition:"all 0.15s",
                    }}
                    onMouseEnter={e=>{e.currentTarget.style.background=D.blueGlow;e.currentTarget.style.color=D.blueL;e.currentTarget.style.borderColor=D.blue+"50"}}
                    onMouseLeave={e=>{e.currentTarget.style.background=D.bgEl;e.currentTarget.style.color=D.textSecondary;e.currentTarget.style.borderColor=D.borderM}}>
                      {hint}
                    </button>
                  ))}
                </div>
              )}
              <div style={{fontSize:10,color:D.textMuted,fontFamily:"JetBrains Mono",
                paddingLeft:isRTL?0:(isAI?36:0), paddingRight:isRTL?(isAI?36:0):0}}>
                {formatTime(msg.ts)}
              </div>
            </div>
          )
        })}

        {loading && (
          <div style={{display:"flex",alignItems:"flex-end",gap:8}}>
            <div style={{width:28,height:28,borderRadius:8,background:D.blueGlow,border:`1px solid ${D.blue}35`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}></div>
            <div style={{padding:"12px 16px",borderRadius:"2px 14px 14px 14px",background:D.bgEl,border:`1px solid ${D.border}`,display:"flex",gap:5,alignItems:"center",height:40}}>
              {[0,1,2].map(i => (
                <div key={i} className="typing-dot" style={{width:6,height:6,borderRadius:"50%",background:D.blue,animationDelay:`${i*0.15}s`}}/>
              ))}
            </div>
          </div>
        )}
        <div ref={endRef}/>
      </div>

      {/* Input */}
      <div dir={isRTL?"rtl":"ltr"} style={{
        padding:"12px 14px", flexShrink:0,
        borderTop:`1px solid ${D.border}`,
        background:D.bgCard,
        display:"flex", gap:8, alignItems:"center",
      }}>
        <input
          ref={inputRef}
          className="inp"
          placeholder={t.typeMessage}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
          style={{flex:1, padding:"10px 14px", fontSize:13.5, borderRadius:12, background:D.bgEl}}
        />
        <button className="btn" onClick={() => sendMessage()} disabled={!input.trim() || loading}
          style={{
            width:42,height:42,borderRadius:11,flexShrink:0,
            background: !input.trim()||loading ? D.bgEl : `linear-gradient(135deg, ${D.blue}, ${D.blueD})`,
            color:"#fff",fontSize:16,
            display:"flex",alignItems:"center",justifyContent:"center",
            border:`1px solid ${!input.trim()||loading ? D.border : "transparent"}`,
            boxShadow: input.trim() ? `0 4px 14px rgba(0,0,0,0.4)` : "none",
          }}>
          {loading ? <Spinner size={16}/> : isRTL ? "←" : "→"}
        </button>
      </div>
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// RESERVATION MODAL
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function ReservationModal({room, user, t, lang, onClose, onConfirm}) {
  const isRTL = lang === "ar"
  const [form, setForm] = useState({date:"2026-05-12", from:"09:00", to:"11:00", purpose:"", note:""})
  const [phase, setPhase] = useState("form")
  const [loading, setLoading] = useState(false)
  const statusColor = room.status==="available" ? D.green : room.status==="reserved" ? D.amber : D.red
  const typeLabels = {classroom:"Salle de cours",lab:"Laboratoire",seminar:"Salle séminaire",amphitheater:"Amphithéâtre",library:"Bibliothèque",conference:"Salle conférence",sport:"Installation sportive"}

  const submit = async () => {
    if (!form.purpose.trim()) return
    setLoading(true)
    await new Promise(r => setTimeout(r, 500))
    const result = onConfirm({roomId:room.id, ...form})
    setLoading(false)
    setPhase(result ? "success" : "conflict")
    if (result) setTimeout(onClose, 2200)
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div dir={isRTL?"rtl":"ltr"} className={`anim-scaleIn glass ${isRTL?"ar":""}`}
        style={{width:"100%",maxWidth:520,borderRadius:20,padding:"28px 30px",
          boxShadow:`0 40px 120px rgba(255,255,255,0.9), 0 0 60px rgba(0,0,0,0.08)`}}>

        {room.noReserve && phase==="form" ? (
          <div className="anim-fadeIn" style={{textAlign:"center",padding:"28px 0"}}>
            <div style={{fontSize:56,marginBottom:14}}>️</div>
            <h3 style={{fontSize:19,fontWeight:700,color:D.blueL,marginBottom:10}}>{room.name}</h3>
            <div style={{fontSize:13,color:D.textSecondary,marginBottom:20,lineHeight:1.7}}>
              Cet espace est <strong style={{color:D.textPrimary}}>non réservable</strong>.<br/>
              Contactez l'administration pour toute demande d'accès.
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6,justifyContent:"center",marginBottom:20}}>
              {room.equipment.map(eq=><span key={eq} className="tag" style={{background:D.bgEl,color:D.textSecondary,border:`1px solid ${D.border}`,fontSize:11}}> {eq}</span>)}
            </div>
            <button className="btn" onClick={onClose} style={{padding:"10px 26px",borderRadius:10,background:`linear-gradient(135deg,${D.blue},${D.blueD})`,color:"#000",fontSize:13,fontWeight:700,boxShadow:`0 4px 16px rgba(0,0,0,0.4)`}}>Fermer</button>
          </div>
        ) : phase === "success" ? (
          <div className="anim-fadeIn" style={{textAlign:"center",padding:"28px 0"}}>
            <div style={{width:72,height:72,borderRadius:"50%",background:D.greenG,border:`2px solid ${D.green}40`,margin:"0 auto 18px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:36}}></div>
            <h3 style={{fontSize:22,fontWeight:700,color:D.green,marginBottom:8}}>
              {user?.role==="admin" ? t.reservSuccess : t.reservPending}
            </h3>
            <p style={{color:D.textSecondary,fontSize:14,lineHeight:1.6}}>
              {room.name} · {form.date}<br/>{form.from} – {form.to}
            </p>
            <div style={{marginTop:20,padding:"12px 20px",borderRadius:10,background:D.bgEl,border:`1px solid ${D.border}`,fontSize:13,color:D.textMuted}}>
              "{form.purpose}"
            </div>
          </div>
        ) : phase === "conflict" ? (
          <div className="anim-fadeIn" style={{textAlign:"center",padding:"28px 0"}}>
            <div style={{width:72,height:72,borderRadius:"50%",background:D.amberG,border:`2px solid ${D.amber}40`,margin:"0 auto 18px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:36}}>️</div>
            <h3 style={{fontSize:22,fontWeight:700,color:D.amber,marginBottom:8}}>{t.conflictMsg}</h3>
            <p style={{color:D.textSecondary,fontSize:14,marginBottom:20}}>Choisissez un autre créneau ou une autre salle.</p>
            <button className="btn" onClick={() => setPhase("form")} style={{padding:"10px 24px",borderRadius:10,background:D.bgEl,border:`1px solid ${D.borderM}`,color:D.textPrimary,fontSize:13,fontWeight:600}}>
              ← Modifier
            </button>
          </div>
        ) : (
          <>
            {/* Header */}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:22}}>
              <div>
                <div style={{fontSize:11,color:D.textMuted,fontWeight:600,letterSpacing:"0.1em",marginBottom:4,fontFamily:"JetBrains Mono"}}>
                  {t.reserve.toUpperCase()} · {room.code}
                </div>
                <h3 style={{fontSize:20,fontWeight:700,color:D.textPrimary,letterSpacing:"-0.02em"}}>{room.name}</h3>
                <div style={{fontSize:13,color:D.textSecondary,marginTop:2}}>{room.building} · {typeLabels[room.type]||room.type}</div>
              </div>
              <button className="btn" onClick={onClose} style={{
                color:D.textMuted,background:D.bgEl,border:`1px solid ${D.border}`,
                borderRadius:8,width:34,height:34,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15
              }}>✕</button>
            </div>

            {/* Room info grid */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:18}}>
              {[
                [t.floor, `${room.floor === 0 ? "RDC" : room.floor+"ᵉ"}`, ""],
                [t.capacity, `${room.capacity} ${t.seats}`, ""],
                ["Surface", `${room.area} m²`, ""],
              ].map(([label, val, icon]) => (
                <div key={label} style={{background:D.bgEl,borderRadius:10,padding:"10px 12px",border:`1px solid ${D.border}`}}>
                  <div style={{fontSize:10,color:D.textMuted,fontWeight:600,marginBottom:4,letterSpacing:"0.05em"}}>{icon} {label.toUpperCase()}</div>
                  <div style={{fontSize:13,fontWeight:700,color:D.textPrimary}}>{val}</div>
                </div>
              ))}
            </div>

            {/* Status warning */}
            {room.status !== "available" && (
              <div style={{background:D.amberG,border:`1px solid ${D.amber}30`,borderRadius:10,padding:"10px 14px",marginBottom:16,display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontSize:16}}>️</span>
                <div>
                  <div style={{fontSize:12,fontWeight:600,color:D.amber}}>
                    {room.status==="reserved" ? "Salle actuellement réservée" : "Salle actuellement occupée"}
                  </div>
                  <div style={{fontSize:11,color:D.amberL,opacity:0.8,marginTop:1}}>Votre demande sera soumise à approbation</div>
                </div>
              </div>
            )}

            {/* Equipment */}
            <div style={{marginBottom:18}}>
              <div style={{fontSize:11,color:D.textMuted,fontWeight:600,letterSpacing:"0.08em",marginBottom:8}}>ÉQUIPEMENTS</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                {room.equipment.map(eq => (
                  <span key={eq} className="tag" style={{background:D.bgEl,color:D.textSecondary,border:`1px solid ${D.border}`,fontSize:11}}>
                     {eq}
                  </span>
                ))}
              </div>
            </div>

            {/* Form */}
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              <div>
                <label style={{fontSize:11,color:D.textMuted,fontWeight:600,letterSpacing:"0.08em",display:"block",marginBottom:6}}>{t.date.toUpperCase()}</label>
                <input className="inp" type="date" value={form.date} onChange={e=>setForm(p=>({...p,date:e.target.value}))}/>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                {[[t.timeFrom,"from"],[t.timeTo,"to"]].map(([label,key])=>(
                  <div key={key}>
                    <label style={{fontSize:11,color:D.textMuted,fontWeight:600,letterSpacing:"0.08em",display:"block",marginBottom:6}}>{label.toUpperCase()}</label>
                    <input className="inp" type="time" value={form[key]} onChange={e=>setForm(p=>({...p,[key]:e.target.value}))}/>
                  </div>
                ))}
              </div>
              <div>
                <label style={{fontSize:11,color:D.textMuted,fontWeight:600,letterSpacing:"0.08em",display:"block",marginBottom:6}}>{t.purpose.toUpperCase()} *</label>
                <input className="inp" placeholder="Ex: Cours Algorithmique — Groupe B2..." value={form.purpose} onChange={e=>setForm(p=>({...p,purpose:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&submit()}/>
              </div>
              <div>
                <label style={{fontSize:11,color:D.textMuted,fontWeight:600,letterSpacing:"0.08em",display:"block",marginBottom:6}}>NOTE (optionnel)</label>
                <input className="inp" placeholder="Informations supplémentaires..." value={form.note} onChange={e=>setForm(p=>({...p,note:e.target.value}))}/>
              </div>

              <div style={{display:"flex",gap:10,marginTop:4}}>
                <button className="btn" onClick={onClose} style={{
                  flex:1,padding:"12px",borderRadius:11,fontSize:14,fontWeight:600,
                  background:"transparent",border:`1.5px solid ${D.border}`,color:D.textSecondary
                }}>{t.cancel}</button>
                <button className="btn" onClick={submit} disabled={loading || !form.purpose.trim()} style={{
                  flex:2,padding:"12px",borderRadius:11,fontSize:14,fontWeight:700,
                  background:`linear-gradient(135deg, ${D.green}, #059669)`,
                  color:"#fff",
                  boxShadow:`0 4px 20px rgba(16,185,129,0.4)`,
                  letterSpacing:"-0.01em",
                }}>
                  {loading
                    ? <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8}}><Spinner size={15} color="#fff"/>Envoi…</div>
                    : `✓ ${t.reserve}`
                  }
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// AUTH PAGE
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function AuthPage({onLogin, t}) {
  const [mode, setMode] = useState("login")
  const [form, setForm] = useState({name:"",email:"",pw:"",role:"student"})
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const submit = async (overEmail, overPw) => {
    const email = overEmail || form.email
    const pw    = overPw    || form.pw
    setError("")
    if (!email || !pw || (mode === "signup" && !form.name)) return setError(t.fillAll)
    setLoading(true)
    try {
      const path = mode === "login" ? "/api/auth/login" : "/api/auth/signup"
      const body = mode === "login"
        ? { email: String(email).trim(), password: String(pw).trim() }
        : { name: String(form.name).trim(), email: String(email).trim(), password: String(pw).trim(), role: form.role }
      const response = await apiFetch(path, { method: "POST", body: JSON.stringify(body) })
      localStorage.setItem("edu_token", response.token)
      await onLogin(response.user)
    } catch (err) {
      setError(err.message || t.wrongCreds)
    } finally {
      setLoading(false)
    }
  }

  return (
<div dir="ltr" className="grid-pattern"
      style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",position:"relative",overflow:"hidden",background:D.bg}}>

      {/* Background glows */}
      {[["10%","15%","radial-gradient(ellipse 600px 500px, rgba(0,0,0,0.06) 0%, transparent 60%)"],
        ["50%","60%","radial-gradient(ellipse 500px 400px, rgba(50,50,50,0.05) 0%, transparent 60%)"],
        ["80%","5%","radial-gradient(ellipse 400px 350px, rgba(100,100,100,0.04) 0%, transparent 60%)"]
      ].map(([top,left,bg],i) => (
        <div key={i} style={{position:"absolute",top,left,width:"100%",height:"100%",background:bg,pointerEvents:"none"}}/>
      ))}


      <div className="anim-fadeUp" style={{width:"100%",maxWidth:440,margin:"20px",padding:"36px 34px",borderRadius:22,
        background:D.bgCard,border:`1px solid ${D.borderM}`,
        boxShadow:`0 40px 120px rgba(255,255,255,0.8), 0 0 0 1px rgba(0,0,0,0.08)`}}>

        {/* Logo */}
        <div className="anim-float" style={{textAlign:"center",marginBottom:32}}>
          <h1 style={{fontSize:26,fontWeight:800,letterSpacing:"-0.03em",marginBottom:4}}>
            <span className="gradient-text">{t.appName}</span>
          </h1>
          <p style={{color:D.textMuted,fontSize:13,fontWeight:500,letterSpacing:"0.01em"}}>{t.appSub}</p>
        </div>

        {/* Mode tabs */}
        <div style={{display:"flex",background:D.bgEl,borderRadius:12,padding:4,marginBottom:24,gap:4,border:`1px solid ${D.border}`}}>
          {[["login",t.login],["signup",t.signup]].map(([m,label]) => (
            <button key={m} className="btn" onClick={() => {setMode(m);setError("")}} style={{
              flex:1,padding:"10px",borderRadius:9,fontSize:14,fontWeight:700,letterSpacing:"-0.01em",
              background: mode===m ? D.blue : "transparent",
              color: mode===m ? "#fff" : D.textMuted,
              boxShadow: mode===m ? `0 4px 16px rgba(0,0,0,0.4)` : "none",
              transition:"all 0.2s",
            }}>{label}</button>
          ))}
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {mode === "signup" && (
            <div>
              <label style={{fontSize:12,color:D.textSecondary,fontWeight:600,letterSpacing:"0.03em",display:"block",marginBottom:6}}>{t.fullName}</label>
              <input className="inp" placeholder="Nom et prénom" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))}/>
            </div>
          )}
          <div>
            <label style={{fontSize:12,color:D.textSecondary,fontWeight:600,letterSpacing:"0.03em",display:"block",marginBottom:6}}>{t.email}</label>
            <input className="inp" type="email" autoComplete="off" name="email" placeholder="exemple@school.edu" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&submit()}/>
          </div>
          <div>
            <label style={{fontSize:12,color:D.textSecondary,fontWeight:600,letterSpacing:"0.03em",display:"block",marginBottom:6}}>{t.password}</label>
            <input className="inp" type="password" autoComplete="off" name="password" placeholder="••••••••" value={form.pw} onChange={e=>setForm(p=>({...p,pw:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&submit()}/>
          </div>
          {mode === "signup" && (
            <div>
              <label style={{fontSize:12,color:D.textSecondary,fontWeight:600,letterSpacing:"0.03em",display:"block",marginBottom:6}}>{t.role}</label>
              <select className="inp" value={form.role} onChange={e=>setForm(p=>({...p,role:e.target.value}))} style={{appearance:"none",cursor:"pointer"}}>
                {["admin","teacher","student"].map(r => <option key={r} value={r}>{ROLE_ICONS[r]} {t[r]}</option>)}
              </select>
            </div>
          )}

          {error && (
            <div style={{background:D.redG,border:`1px solid ${D.red}30`,borderRadius:10,padding:"10px 14px",
              display:"flex",alignItems:"center",gap:8,color:D.red,fontSize:13,fontWeight:500}}>
              <span>️</span> {error}
            </div>
          )}

          <button className="btn anim-glow" onClick={() => submit()} disabled={loading} style={{
            padding:"13px",borderRadius:12,fontSize:15,fontWeight:700,letterSpacing:"-0.01em",
            background:`linear-gradient(135deg, ${D.blue}, ${D.blueD})`,color:"#fff",marginTop:4,
            boxShadow:`0 8px 24px rgba(0,0,0,0.4)`,
          }}>
            {loading
              ? <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8}}><Spinner color="#fff"/>Connexion…</div>
              : mode === "login" ? t.login : t.signup
            }
          </button>
        </div>

        <p style={{textAlign:"center",marginTop:18,color:D.textMuted,fontSize:13}}>
          {mode==="login" ? t.noAcc : t.hasAcc}{" "}
          <span onClick={() => {setMode(m=>m==="login"?"signup":"login");setError("")}}
            style={{color:D.blueL,cursor:"pointer",fontWeight:700,letterSpacing:"-0.01em"}}>
            {mode==="login" ? t.signup : t.login}
          </span>
        </p>
      </div>
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SIDEBAR
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function Sidebar({user, view, setView, t, open, setOpen}) {
  const roleColor = ROLE_COLORS[user?.role] || D.textSecondary
  const roleBg    = ROLE_BG[user?.role]    || D.bgEl

  const NAV_SECTIONS = [
    {
      title: "NAVIGATION",
      items: [
        {id:"dashboard", icon:"⊞", label:t.dashboard},
        {id:"view3d",    icon:"◈", label:t.view3d},
        {id:"rooms",     icon:"", label:t.rooms},
      ]
    },
    {
      title: "GESTION",
      items: [
        {id:"reservations", icon:"", label:t.reservations},
        {id:"schedule",     icon:"", label:t.schedule},
      ]
    },
    ...(user?.role === "admin" ? [{
      title: "ADMINISTRATION",
      items: [
        {id:"users", icon:"", label:t.users},
        {id:"stats", icon:"", label:t.stats},
      ]
    }] : []),
    {
      title: "COMPTE",
      items: [
        {id:"profile", icon:"", label:t.profile},
      ]
    }
  ]

  return (
    <>
      {open && <div onClick={() => setOpen(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:198,backdropFilter:"blur(2px)"}}/>}
      <aside style={{
        position:"fixed", top:0, bottom:0,
        left: 0,
        width:220,
        background:D.bgCard,
        borderRight: `1px solid ${D.border}`,
        borderLeft: "none",
        display:"flex", flexDirection:"column",
        zIndex:199,
        transform: open ? "translateX(0)" : "translateX(-100%)",
        transition:"transform 0.3s cubic-bezier(0.16,1,0.3,1)",
        boxShadow: open ? "20px 0 60px rgba(0,0,0,0.6)" : "none",
      }}>
        {/* Logo */}
        <div style={{padding:"20px 18px",borderBottom:`1px solid ${D.border}`,display:"flex",alignItems:"center",gap:11}}>
          <div style={{
            width:38,height:38,borderRadius:11,
            background:`linear-gradient(135deg, ${D.blueGlow}, rgba(139,92,246,0.18))`,
            border:`1.5px solid rgba(255,255,255,0.3)`,
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,
            flexShrink:0,
          }}></div>
          <div>
            <div style={{fontSize:15,fontWeight:800,letterSpacing:"-0.02em"}} className="gradient-text">{t.appName}</div>
            <div style={{fontSize:9.5,color:D.textMuted,fontWeight:500,fontFamily:"JetBrains Mono",letterSpacing:"0.06em",marginTop:1}}>v2.6 PRO</div>
          </div>
        </div>

        {/* Nav sections */}
        <nav className="custom-scroll" style={{flex:1,padding:"12px 10px",display:"flex",flexDirection:"column",gap:20,overflowY:"auto"}}>
          {NAV_SECTIONS.map(section => (
            <div key={section.title}>
              <div style={{fontSize:9.5,color:D.textDisabled,fontWeight:700,letterSpacing:"0.1em",padding:"0 10px",marginBottom:5,fontFamily:"JetBrains Mono"}}>
                {section.title}
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:1}}>
                {section.items.map(item => {
                  const active = view === item.id
                  return (
                    <button key={item.id} className={`nav-item ${active?"active":""}`} onClick={() => {setView(item.id);setOpen(false)}}
                      dir="ltr" style={{textAlign:"left"}}>
                      <span style={{fontSize:16,width:22,textAlign:"center",opacity:active?1:0.65}}>{item.icon}</span>
                      <span style={{flex:1,letterSpacing:"-0.01em"}}>{item.label}</span>
                      {active && <div style={{width:5,height:5,borderRadius:"50%",background:D.blue,flexShrink:0}}/>}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User card */}
        <div style={{padding:"14px 12px",borderTop:`1px solid ${D.border}`}}>
          <div style={{
            display:"flex",alignItems:"center",gap:10,
            padding:"11px 12px",borderRadius:12,
            background:D.bgEl,border:`1px solid ${D.border}`,
          }}>
            <div style={{overflow:"hidden",flex:1}}>
              <div style={{fontSize:12.5,fontWeight:700,color:D.textPrimary,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",letterSpacing:"-0.01em"}}>
                {user?.name}
              </div>
              <div style={{marginTop:3,display:"flex",alignItems:"center",gap:5}}>
                <span className="tag" style={{
                  background:roleBg,color:roleColor,
                  border:`1px solid ${roleColor}30`,
                  fontSize:9.5,padding:"1px 8px",fontWeight:700
                }}>{t[user?.role]}</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// TOP BAR
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function TopBar({user, t, onLogout, toggle, clock}) {
  return (
    <header dir="ltr" style={{
      height:54, background:"#fff",
      borderBottom:"1px solid #e5e7eb",
      display:"flex", alignItems:"center", padding:"0 16px", gap:10,
      position:"fixed", top:0, left:0, right:0,
      zIndex:100,
      boxShadow:"none",
    }}>
      <button className="btn" onClick={toggle} style={{
        color:D.textMuted,background:D.bgEl,border:`1px solid ${D.border}`,
        borderRadius:9,width:34,height:34,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16
      }}>☰</button>

      <div style={{display:"flex",alignItems:"center",gap:8,marginLeft:"auto"}}>
        {/* Logout */}
        <button className="btn" onClick={onLogout} style={{
          display:"flex",alignItems:"center",gap:7,
          padding:"6px 14px",borderRadius:9,
          background:"transparent",border:`1px solid ${D.border}`,
          color:D.textMuted,fontSize:13,fontWeight:600,
        }}>
          <span style={{fontSize:14}}></span>
          {t.logout}
        </button>
      </div>
    </header>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// DASHBOARD
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function Dashboard({user, rooms, reservations, users, t, isRTL, lang, setView, setSelRoom}) {
  const avail   = rooms.filter(r=>r.status==="available").length
  const occ     = rooms.filter(r=>r.status==="occupied").length
  const pend    = reservations.filter(r=>r.status==="pending").length
  const conf    = reservations.filter(r=>r.status==="confirmed").length
  const myRes   = reservations.filter(r => String(r.userId) === String(user?.id))
  const oRate   = Math.round(((rooms.length-avail)/rooms.length)*100)
  const recent  = (user?.role==="admin" ? reservations : myRes).slice(0,6)
  const avRooms = rooms.filter(r=>r.status==="available").slice(0,4)
  const weekData = [58,74,82,60,90,48,35]
  const maxW    = Math.max(...weekData)
  const wLabels = isRTL ? ["أح","اث","ثل","أر","خم","جم","سب"] : ["D","L","M","M","J","V","S"]

  const getGreeting = () => {
    const h = new Date().getHours()
    return h < 12 ? t.goodMorning : h < 18 ? t.goodAfternoon : t.welcomeBack
  }

  const roleColor = ROLE_COLORS[user?.role] || D.textSecondary

  const quickActions = [
    {icon:"◈",label:t.view3DMap,  color:D.blue,   desc:"Interactive building map",fn:()=>setView("view3d")},
    {icon:"",label:t.makeReservation, color:D.green,  desc:"Find and book a room",fn:()=>setView("rooms")},
    {icon:"",label:t.mySchedule,color:D.purple, desc:"Weekly timetable",fn:()=>setView("schedule")},
    ...(user?.role==="admin"?[{icon:"",label:t.manageUsers,color:D.amber,desc:"User administration",fn:()=>setView("users")}]:[]),
  ]

  return (
    <div dir={isRTL?"rtl":"ltr"} className={`anim-fadeUp ${isRTL?"ar":""}`} style={{padding:22,display:"flex",flexDirection:"column",gap:18}}>

      {/* Welcome banner */}
      <div style={{
        borderRadius:18,padding:"22px 26px",
        background:`linear-gradient(135deg, #0d1e3a 0%, #0a1628 50%, #0d1e38 100%)`,
        border:`1px solid ${D.borderM}`,
        position:"relative",overflow:"hidden",
      }}>
        <div style={{position:"absolute",top:-50,right:-50,width:250,height:250,borderRadius:"50%",background:`radial-gradient(rgba(255,255,255,0.12),transparent)`,pointerEvents:"none"}}/>
        <div style={{position:"absolute",bottom:-40,left:"25%",width:180,height:180,borderRadius:"50%",background:`radial-gradient(rgba(139,92,246,0.08),transparent)`,pointerEvents:"none"}}/>
        <div style={{position:"relative",display:"flex",alignItems:"center",gap:18,flexWrap:"wrap"}}>
          <Avatar user={user} size={56}/>
          <div style={{flex:1}}>
            <div style={{fontSize:12,color:D.textMuted,fontWeight:600,letterSpacing:"0.05em",marginBottom:4}}>{getGreeting()}</div>
            <h2 style={{fontSize:22,fontWeight:800,color:D.textPrimary,letterSpacing:"-0.03em",marginBottom:8}}>{user?.name}</h2>
            <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
              <span className="tag" style={{background:ROLE_BG[user?.role],color:roleColor,border:`1px solid ${roleColor}35`,fontSize:12,fontWeight:700,padding:"4px 12px"}}>
                {t[user?.role]}
              </span>
              {user?.dept && <span className="tag" style={{background:D.bgEl,color:D.textSecondary,border:`1px solid ${D.border}`,fontSize:12}}>
                 {user.dept}
              </span>}
            </div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:11,color:D.textMuted,marginBottom:3,fontFamily:"JetBrains Mono"}}>
              {new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}
            </div>
            <div style={{fontSize:12,color:D.green,fontWeight:600,display:"flex",alignItems:"center",gap:6}}>
              <LiveDot color={D.green}/> {t.realtimeLabel}
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
        <StatCard icon="" value={avail}  label={t.availRooms}       color={D.green}  sub={`${oRate}% occupancy`} trend={4}  onClick={()=>setView("rooms")}/>
        <StatCard icon="" value={rooms.filter(r=>r.status==="reserved").length} label={t.reserved} color={D.amber} onClick={()=>setView("rooms")}/>
        <StatCard icon="" value={occ}    label={t.occupied}          color={D.red}                               onClick={()=>setView("rooms")}/>
        {user?.role==="admin"
          ? <StatCard icon="" value={pend} label={t.pendingApprovals} color={D.orange} sub={`${conf} confirmed`} trend={-3} onClick={()=>setView("reservations")}/>
          : <StatCard icon="" value={myRes.length} label={t.myRes}   color={D.blue}                              onClick={()=>setView("reservations")}/>
        }
      </div>

      {/* Middle row: Quick actions + Weekly chart */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
        {/* Quick actions */}
        <div className="card" style={{padding:"18px"}}>
          <div style={{fontSize:11,color:D.textMuted,fontWeight:700,letterSpacing:"0.08em",marginBottom:14,fontFamily:"JetBrains Mono"}}>
            {t.quickActions.toUpperCase()}
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {quickActions.map((a, i) => (
              <button key={i} className="btn" onClick={a.fn} style={{
                display:"flex",alignItems:"center",gap:12,
                padding:"12px 14px",borderRadius:11,
                background:`${a.color}0d`,border:`1.5px solid ${a.color}22`,
                color:a.color,
                fontFamily:"Inter",fontWeight:600,fontSize:13.5,
                textAlign:isRTL?"right":"left",letterSpacing:"-0.01em",
                transition:"all 0.18s",
              }}
              onMouseEnter={e=>{e.currentTarget.style.background=`${a.color}1d`;e.currentTarget.style.borderColor=`${a.color}45`}}
              onMouseLeave={e=>{e.currentTarget.style.background=`${a.color}0d`;e.currentTarget.style.borderColor=`${a.color}22`}}>
                <span style={{fontSize:18,width:24,textAlign:"center"}}>{a.icon}</span>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700}}>{a.label}</div>
                  <div style={{fontSize:11,color:`${a.color}80`,fontWeight:400,marginTop:1}}>{a.desc}</div>
                </div>
                <span style={{opacity:0.4,fontSize:16}}>{isRTL?"←":"→"}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Weekly occupancy bar chart */}
        <div className="card" style={{padding:"18px"}}>
          <div style={{fontSize:11,color:D.textMuted,fontWeight:700,letterSpacing:"0.08em",marginBottom:16,fontFamily:"JetBrains Mono"}}>
            {t.weeklyOccupancy.toUpperCase()}
          </div>
          <div style={{display:"flex",alignItems:"flex-end",gap:6,height:100,marginBottom:10}}>
            {weekData.map((v,i) => {
              const isToday = i === new Date().getDay()
              return (
                <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",height:"100%",justifyContent:"flex-end",gap:3}}>
                  <div style={{
                    width:"100%",borderRadius:"5px 5px 0 0",
                    background: isToday ? D.blue : `linear-gradient(to top, ${D.blue}60, ${D.blue}30)`,
                    height:`${(v/maxW)*100}%`,
                    boxShadow: isToday ? `0 0 10px ${D.blueGlow}` : "none",
                    transition:"height 0.6s cubic-bezier(0.16,1,0.3,1)",
                    position:"relative",
                  }}>
                    {isToday && <div style={{position:"absolute",top:-18,left:"50%",transform:"translateX(-50%)",fontSize:10,color:D.blueL,fontWeight:700,fontFamily:"JetBrains Mono",whiteSpace:"nowrap"}}>{v}%</div>}
                  </div>
                </div>
              )
            })}
          </div>
          <div style={{display:"flex",gap:6}}>
            {wLabels.map((d,i)=>(
              <div key={i} style={{flex:1,textAlign:"center",fontSize:10,color:i===new Date().getDay()?D.blueL:D.textDisabled,fontFamily:"JetBrains Mono",fontWeight:i===new Date().getDay()?700:400}}>
                {d}
              </div>
            ))}
          </div>
          <div style={{marginTop:14,padding:"10px 14px",borderRadius:9,background:D.bgEl,border:`1px solid ${D.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div><div style={{fontSize:11,color:D.textMuted,marginBottom:2}}>Taux actuel</div><div style={{fontSize:20,fontWeight:800,color:D.orange,letterSpacing:"-0.02em"}}>{oRate}%</div></div>
            <div style={{textAlign:"right"}}><div style={{fontSize:11,color:D.textMuted,marginBottom:2}}>Salles dispo</div><div style={{fontSize:20,fontWeight:800,color:D.green,letterSpacing:"-0.02em"}}>{avail}/{rooms.length}</div></div>
          </div>
        </div>
      </div>

      {/* Available rooms */}
      {avRooms.length > 0 && (
        <div className="card" style={{padding:"18px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <div style={{fontSize:11,color:D.textMuted,fontWeight:700,letterSpacing:"0.08em",fontFamily:"JetBrains Mono"}}>SALLES DISPONIBLES</div>
            <button className="btn" onClick={() => setView("rooms")} style={{fontSize:12,color:D.blueL,background:"none",fontWeight:600}}>Voir tout →</button>
          </div>
          <div style={{display:"flex",gap:9,flexWrap:"wrap"}}>
            {avRooms.map(r => (
              <button key={r.id} className="btn card-hover" onClick={() => setSelRoom(r)} style={{
                display:"flex",alignItems:"center",gap:9,
                padding:"10px 14px",borderRadius:10,
                background:D.greenG,border:`1.5px solid ${D.green}30`,
                color:D.textPrimary,fontSize:13,fontWeight:600,letterSpacing:"-0.01em",
              }}>
                <div className="status-dot available"/>
                <div style={{textAlign:"left"}}>
                  <div>{r.name}</div>
                  <div style={{fontSize:10.5,color:D.textMuted,fontWeight:400,marginTop:1}}>{r.capacity}p · {r.building}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Recent activity */}
      <div className="card" style={{padding:"18px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div style={{fontSize:11,color:D.textMuted,fontWeight:700,letterSpacing:"0.08em",fontFamily:"JetBrains Mono"}}>{t.recentActivity.toUpperCase()}</div>
          <button className="btn" onClick={() => setView("reservations")} style={{fontSize:12,color:D.blueL,background:"none",fontWeight:600}}>Voir tout →</button>
        </div>
        {recent.length === 0 ? (
          <div style={{textAlign:"center",padding:"24px",color:D.textMuted}}>
            <div style={{fontSize:36,marginBottom:8}}></div>
            <div style={{fontSize:13}}>{t.noReservations}</div>
          </div>
        ) : (
          <div style={{display:"flex",flexDirection:"column"}}>
            {recent.map((res, idx) => {
              const rm = rooms.find(r => r.id === res.roomId)
              const ru = users.find(u => u.id === res.userId)
              const sc = res.status==="confirmed" ? D.green : res.status==="pending" ? D.amber : D.red
              return (
                <div key={res.id} style={{
                  display:"flex",alignItems:"center",gap:13,
                  padding:"12px 0",
                  borderBottom: idx < recent.length-1 ? `1px solid ${D.border}` : "none",
                }}>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:13.5,fontWeight:700,color:D.textPrimary,letterSpacing:"-0.01em",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{rm?.name}</div>
                    <div style={{fontSize:11.5,color:D.textMuted,marginTop:2,display:"flex",gap:10,flexWrap:"wrap"}}>
                      <span> {ru?.name}</span>
                      <span> {res.date}</span>
                      <span> {res.from}–{res.to}</span>
                    </div>
                    {res.purpose && <div style={{fontSize:11,color:D.textSecondary,marginTop:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>"{res.purpose}"</div>}
                  </div>
                  <StatusBadge status={res.status} t={t}/>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 3D VIEW PAGE
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function View3DPage({rooms, t, isRTL, onRoomSelect}) {
  return (
    <div dir={isRTL?"rtl":"ltr"} className={`anim-fadeIn ${isRTL?"ar":""}`}
      style={{padding:18,height:"calc(100vh - 54px)",display:"flex",flexDirection:"column",gap:12}}>
      {/* Header */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10}}>
        <div>
          <h2 style={{fontSize:20,fontWeight:800,letterSpacing:"-0.02em",marginBottom:3}} className="gradient-text">{t.view3d}</h2>
          <p style={{color:D.textMuted,fontSize:12,fontFamily:"JetBrains Mono"}}>INTERACTIVE 3D BUILDING · CLICK ROOM TO RESERVE</p>
        </div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap",alignItems:"center"}}>
          {[[D.blue,"Cours"],[D.purple,"Labo"],[D.cyan,"Sém/Conf"],[D.amber,"Biblio/Gym"],[D.orange,"Admin"],[D.green,"Disponible"],[D.red,"Occupé"]].map(([c,l]) => (
            <div key={l} style={{display:"flex",alignItems:"center",gap:7}}>
              <div style={{width:10,height:10,borderRadius:3,background:c,boxShadow:`0 0 8px ${c}80`}}/>
              <span style={{fontSize:11.5,color:D.textSecondary,fontWeight:500}}>{l}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3D Canvas */}
      <div style={{
        flex:1,borderRadius:18,overflow:"hidden",
        border:`1px solid ${D.borderM}`,
        boxShadow:`0 0 60px rgba(255,255,255,0.06), inset 0 0 40px rgba(5,9,20,0.3)`,
        position:"relative",minHeight:300
      }}>
        <Scene3D rooms={rooms} onRoomSelect={onRoomSelect}/>
      </div>

      {/* Room quick select */}
      <div style={{display:"flex",gap:6,flexWrap:"wrap",maxHeight:60,overflowY:"auto"}}>
        {rooms.map(r => {
          const c = r.status==="available" ? D.green : r.status==="reserved" ? D.amber : D.red
          return (
            <button key={r.id} className="btn" onClick={() => onRoomSelect(r)} style={{
              padding:"5px 12px",borderRadius:20,fontSize:11.5,fontWeight:600,
              background:`${c}10`,border:`1.5px solid ${c}30`,color:c,
              transition:"all 0.15s",
            }}>
              {r.code}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ROOMS PAGE
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function RoomsPage({rooms, t, isRTL, onRoomSelect}) {
  const [search, setSearch]  = useState("")
  const [status, setStatus]  = useState("all")
  const [floor,  setFloor]   = useState("all")
  const [type,   setType]    = useState("all")
  const [sort,   setSort]    = useState("name")

  const types = [...new Set(rooms.map(r => r.type))]
  const typeColors = {classroom:D.blue,lab:D.purple,seminar:D.cyan,amphitheater:D.red,library:D.amber,conference:D.green,sport:D.orange,cafeteria:"#84cc16",admin:D.amber,medical:"#fb7185",corridor:D.textMuted,toilet:D.cyan}

  const filtered = useMemo(() => {
    let out = rooms.filter(r => {
      const ms = r.name.toLowerCase().includes(search.toLowerCase())
             || r.code.toLowerCase().includes(search.toLowerCase())
             || r.building.toLowerCase().includes(search.toLowerCase())
             || r.equipment.some(e => e.toLowerCase().includes(search.toLowerCase()))
      return ms
        && (status==="all" || r.status===status)
        && (floor==="all"  || r.floor===Number(floor))
        && (type==="all"   || r.type===type)
    })
    if (sort === "capacity") out = [...out].sort((a,b) => b.capacity - a.capacity)
    else if (sort === "floor") out = [...out].sort((a,b) => a.floor - b.floor)
    return out
  }, [rooms, search, status, floor, type, sort])

  const typeLabels = {classroom:"Cours",lab:"Labo",seminar:"Séminaire",amphitheater:"Amphi",library:"Biblio",conference:"Conférence",sport:"Sport"}

  return (
    <div dir={isRTL?"rtl":"ltr"} className={`anim-fadeUp ${isRTL?"ar":""}`} style={{padding:22}}>
      {/* Header + filters */}
      <div style={{marginBottom:20}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginBottom:16,flexWrap:"wrap",gap:10}}>
          <div>
            <h2 style={{fontSize:20,fontWeight:800,letterSpacing:"-0.02em",marginBottom:3}} className="gradient-text">{t.rooms}</h2>
            <p style={{color:D.textMuted,fontSize:13}}>{filtered.length} salle{filtered.length>1?"s":""} · {rooms.filter(r=>r.status==="available").length} disponible{rooms.filter(r=>r.status==="available").length>1?"s":""}</p>
          </div>
        </div>

        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          <div style={{position:"relative",flex:"1 1 180px"}}>
            <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:D.textMuted,fontSize:15,pointerEvents:"none"}}></span>
            <input className="inp" placeholder={t.search} value={search} onChange={e=>setSearch(e.target.value)} style={{paddingLeft:36}}/>
          </div>
          {[
            [status, setStatus, [["all",t.all],["available",t.available],["reserved",t.reserved],["occupied",t.occupied]]],
            [floor,  setFloor,  [["all",t.all],[0,"RDC"],[1,"Étage 1"],[2,"Étage 2"],[3,"Étage 3"]]],
            [type,   setType,   [["all",t.all],...types.map(ty=>[ty,typeLabels[ty]||ty])]],
            [sort,   setSort,   [["name","Nom"],["capacity","Capacité"],["floor","Étage"]]],
          ].map(([val,setter,opts],i) => (
            <select key={i} className="inp" value={val} onChange={e=>setter(e.target.value)} style={{flex:"0 0 auto",width:"auto",appearance:"none",cursor:"pointer",paddingRight:28}}>
              {opts.map(([v,l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          ))}
        </div>
      </div>

      {/* No results */}
      {filtered.length === 0 && (
        <div style={{textAlign:"center",padding:"60px 20px",color:D.textMuted}}>
          <div style={{fontSize:48,marginBottom:12}}></div>
          <div style={{fontSize:15,fontWeight:600,marginBottom:6}}>Aucune salle trouvée</div>
          <div style={{fontSize:13}}>{t.noResults}</div>
        </div>
      )}

      {/* Room grid */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))",gap:14}}>
        {filtered.map(room => {
          const sc = room.status==="available" ? D.green : room.status==="reserved" ? D.amber : D.red
          const typeLabel = typeLabels[room.type] || room.type
          return (
            <div key={room.id} className="card card-hover" onClick={() => onRoomSelect(room)}
              style={{padding:18,borderColor:room.status==="available"?`${D.green}20`:D.border}}>
              {/* Top: code + status */}
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
                <div>
                  <div style={{fontSize:10.5,color:D.textMuted,fontWeight:600,letterSpacing:"0.08em",fontFamily:"JetBrains Mono",marginBottom:3}}>{room.code}</div>
                  <div style={{fontSize:15,fontWeight:800,color:D.textPrimary,letterSpacing:"-0.02em",lineHeight:1.2}}>{room.name}</div>
                </div>
                <StatusBadge status={room.status} t={t}/>
              </div>

              {/* Building + type */}
              <div style={{fontSize:12,color:D.textMuted,marginBottom:12,display:"flex",alignItems:"center",gap:6}}>
                <span>{room.building}</span>
                <span style={{color:D.border}}>·</span>
                <span className="tag" style={{background:`${typeColors[room.type]||D.blue}15`,color:typeColors[room.type]||D.blueL,border:`1px solid ${(typeColors[room.type]||D.blue)}30`,fontSize:10.5}}>{typeLabel}</span>
              </div>

              {/* Stats row */}
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:7,marginBottom:12}}>
                {[
                  ["", room.floor === 0 ? "RDC" : `Fl.${room.floor}`, D.textSecondary],
                  ["", `${room.capacity}p`,                            D.textSecondary],
                  ["", `${room.area}m²`,                              D.textSecondary],
                ].map(([ic,val,c]) => (
                  <div key={ic} style={{background:D.bgEl,borderRadius:8,padding:"7px 8px",border:`1px solid ${D.border}`,textAlign:"center"}}>
                    <div style={{fontSize:13,marginBottom:2}}>{ic}</div>
                    <div style={{fontSize:11.5,fontWeight:700,color:c,fontFamily:"JetBrains Mono"}}>{val}</div>
                  </div>
                ))}
              </div>

              {/* Equipment tags */}
              <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:14,minHeight:24}}>
                {room.equipment.slice(0,3).map(eq => (
                  <span key={eq} className="tag" style={{background:D.bgEl,color:D.textMuted,border:`1px solid ${D.border}`,fontSize:10}}> {eq}</span>
                ))}
                {room.equipment.length > 3 && (
                  <span className="tag" style={{background:D.bgEl,color:D.textMuted,border:`1px solid ${D.border}`,fontSize:10}}>+{room.equipment.length-3}</span>
                )}
              </div>

              {/* Capacity progress */}
              <div style={{marginBottom:12}}>
                <ProgressBar value={room.capacity} max={320} color={sc}/>
              </div>

              {/* CTA */}
              <button className="btn" style={{
                width:"100%",padding:"9px",borderRadius:9,fontSize:13,fontWeight:700,
                background: room.noReserve ? D.bgEl : room.status==="available" ? `${D.green}15` : D.bgEl,
                border: `1.5px solid ${room.noReserve ? D.border : sc+"30"}`,
                color: room.noReserve ? D.textMuted : sc,
                letterSpacing:"-0.01em",
                cursor: room.noReserve ? "default" : "pointer",
              }} onClick={e => room.noReserve && e.stopPropagation()}>
                {room.noReserve ? `️ ${t.details}` : room.status==="available" ? `✚ ${t.reserve}` : ` ${t.details}`}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// RESERVATIONS PAGE
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function ReservationsPage({reservations, rooms, users, user, t, isRTL, onUpdateStatus}) {
  const [filter, setFilter] = useState("all")
  const [search, setSearch] = useState("")
  const canViewAll = user?.role === "admin" || user?.role === "teacher"
  const canApprove = user?.role === "admin"
  const base     = canViewAll ? reservations : reservations.filter(r => String(r.userId) === String(user?.id))
  const filtered = useMemo(() => base.filter(r => {
    const rm = rooms.find(x => x.id===r.roomId)
    return (filter==="all" || r.status===filter)
        && (!search || (rm?.name||"").toLowerCase().includes(search.toLowerCase()) || (r.purpose||"").toLowerCase().includes(search.toLowerCase()))
  }), [base, filter, search, rooms])

  return (
    <div dir={isRTL?"rtl":"ltr"} className={`anim-fadeUp ${isRTL?"ar":""}`} style={{padding:22}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20,flexWrap:"wrap",gap:12}}>
        <div>
          <h2 style={{fontSize:20,fontWeight:800,letterSpacing:"-0.02em",marginBottom:3}} className="gradient-text">
            {canViewAll ? t.allRes : t.myRes}
          </h2>
          <p style={{color:D.textMuted,fontSize:13}}>{filtered.length} résultat{filtered.length>1?"s":""}</p>
        </div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          <div style={{position:"relative"}}>
            <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:D.textMuted,fontSize:14,pointerEvents:"none"}}></span>
            <input className="inp" placeholder={t.search} value={search} onChange={e=>setSearch(e.target.value)} style={{paddingLeft:36,width:180}}/>
          </div>
          <div style={{display:"flex",gap:2,background:D.bgEl,borderRadius:10,padding:3,border:`1px solid ${D.border}`}}>
            {["all","pending","confirmed","cancelled"].map(f => (
              <button key={f} className="btn" onClick={() => setFilter(f)} style={{
                padding:"6px 13px",borderRadius:8,fontSize:12,fontWeight:700,
                background: filter===f ? D.blue : "transparent",
                color: filter===f ? "#fff" : D.textMuted,
                boxShadow: filter===f ? `0 2px 8px rgba(255,255,255,0.4)` : "none",
              }}>
                {f==="all" ? "All" : (t[f]||f).slice(0,4)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {filtered.length === 0 && (
          <div style={{textAlign:"center",padding:"60px 20px",color:D.textMuted}}>
            <div style={{fontSize:48,marginBottom:10}}></div>
            <div style={{fontSize:14,fontWeight:600}}>{t.noReservations}</div>
          </div>
        )}
        {filtered.map(res => {
          const rm = rooms.find(r => r.id===res.roomId)
          const ru = users.find(u => u.id===res.userId)
          const sc = res.status==="confirmed" ? D.green : res.status==="pending" ? D.amber : D.red
          return (
            <div key={res.id} className="card" style={{
              padding:"16px 20px",
              display:"flex",alignItems:"center",gap:14,flexWrap:"wrap",
              borderLeft:`3px solid ${sc}`,
              transition:"all 0.15s",
            }}>
              <div style={{width:44,height:44,borderRadius:12,flexShrink:0,
                background:`${sc}12`,border:`1px solid ${sc}25`,
                display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>
                {res.status==="confirmed"?"":res.status==="pending"?"":""}
              </div>
              <div style={{flex:1,minWidth:200}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:3,flexWrap:"wrap"}}>
                  <span style={{fontSize:14.5,fontWeight:800,color:D.textPrimary,letterSpacing:"-0.02em"}}>{rm?.name || "?"}</span>
                  {rm?.code && <span style={{fontSize:10.5,color:D.textMuted,fontFamily:"JetBrains Mono",background:D.bgEl,border:`1px solid ${D.border}`,borderRadius:5,padding:"1px 7px"}}>{rm.code}</span>}
                </div>
                <div style={{fontSize:12,color:D.textMuted,display:"flex",gap:12,flexWrap:"wrap",marginBottom:res.purpose?4:0}}>
                  <span> {ru?.name}</span>
                  <span> {res.date}</span>
                  <span> {res.from} → {res.to}</span>
                  {res.note && <span> {res.note}</span>}
                </div>
                {res.purpose && <div style={{fontSize:12.5,color:D.textSecondary,fontStyle:"italic"}}>"{res.purpose}"</div>}
              </div>
              <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                <StatusBadge status={res.status} t={t}/>
                {canApprove && res.status==="pending" && (
                  <>
                    <button className="btn" onClick={() => onUpdateStatus(res.id,"confirmed")} style={{
                      padding:"7px 14px",borderRadius:8,fontSize:12.5,fontWeight:700,
                      background:D.greenG,border:`1.5px solid ${D.green}35`,color:D.green,
                    }}>✓ {t.approve}</button>
                    <button className="btn" onClick={() => onUpdateStatus(res.id,"cancelled")} style={{
                      padding:"7px 14px",borderRadius:8,fontSize:12.5,fontWeight:700,
                      background:D.redG,border:`1.5px solid ${D.red}35`,color:D.red,
                    }}>✕ {t.reject}</button>
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SCHEDULE PAGE
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function SchedulePage({user, reservations, rooms, t, isRTL, lang}) {
  const HOURS = ["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00"]
  const DAYS  = ["Dim","Lun","Mar","Mer","Jeu","Ven","Sam"]
  const today = new Date().getDay()
  const personal = user?.role !== "admin"
  const filteredReservations = reservations.filter(r => r.status !== "cancelled" && (user?.role === "admin" || String(r.userId) === String(user?.id)))
  const confirmedCount = filteredReservations.filter(r => r.status === "confirmed").length
  const pendingCount = filteredReservations.filter(r => r.status === "pending").length
  const pageTitle = user?.role === "admin" ? t.schedule : t.mySchedule
  const pageSubtitle = user?.role === "admin"
    ? t.adminSchedule
    : user?.role === "teacher"
      ? t.teacherSchedule
      : t.studentSchedule

  const coversHour = (reservation, hour) => {
    try {
      return reservation.from <= hour && hour < reservation.to
    } catch {
      return false
    }
  }

  return (
    <div dir={isRTL?"rtl":"ltr"} className={`anim-fadeUp ${isRTL?"ar":""}`} style={{padding:22}}>
      <div style={{marginBottom:20}}>
        <h2 style={{fontSize:20,fontWeight:800,letterSpacing:"-0.02em",marginBottom:3}} className="gradient-text">{pageTitle}</h2>
        <p style={{color:D.textMuted,fontSize:13}}>{pageSubtitle}</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:12,marginBottom:18}}>
        <div className="card" style={{padding:18,border:`1px solid ${D.border}`}}>
          <div style={{fontSize:12,color:D.textMuted,fontWeight:700,letterSpacing:"0.08em",marginBottom:8}}>{t.confirmed.toUpperCase()}</div>
          <div style={{fontSize:22,fontWeight:800,color:D.green}}>{confirmedCount}</div>
        </div>
        <div className="card" style={{padding:18,border:`1px solid ${D.border}`}}>
          <div style={{fontSize:12,color:D.textMuted,fontWeight:700,letterSpacing:"0.08em",marginBottom:8}}>{t.pending.toUpperCase()}</div>
          <div style={{fontSize:22,fontWeight:800,color:D.orange}}>{pendingCount}</div>
        </div>
        {user?.role === "admin" && (
          <div className="card" style={{padding:18,border:`1px solid ${D.border}`}}>
            <div style={{fontSize:12,color:D.textMuted,fontWeight:700,letterSpacing:"0.08em",marginBottom:8}}>{t.all.toUpperCase()}</div>
            <div style={{fontSize:22,fontWeight:800,color:D.blue}}>{filteredReservations.length}</div>
          </div>
        )}
      </div>
      {filteredReservations.length === 0 && (
        <div style={{padding:32,background:D.bgEl,border:`1px solid ${D.border}`,borderRadius:18,textAlign:"center",color:D.textMuted}}>
          <div style={{fontSize:24,marginBottom:10}}></div>
          <div style={{fontSize:14,fontWeight:600}}>{t.noSchedule}</div>
        </div>
      )}
      <div className="card scan-effect" style={{overflow:"auto",display: filteredReservations.length === 0 ? "none" : "block"}}>
        <div style={{display:"grid",gridTemplateColumns:`72px repeat(${DAYS.length},1fr)`,gridTemplateRows:`42px repeat(${HOURS.length}, 42px)`,minWidth:580}}>
          {/* Header */}
          <div style={{padding:"12px 8px",borderBottom:`1px solid ${D.border}`,background:D.bgEl}}/>
          {DAYS.map((d,i) => (
            <div key={d} style={{
              padding:"12px 6px",borderBottom:`1px solid ${D.border}`,borderLeft:`1px solid ${D.border}`,
              textAlign:"center",background:i===today?`${D.blue}12`:D.bgEl,
              fontSize:12,fontWeight:i===today?700:500,
              color:i===today?D.blueL:D.textMuted,
              letterSpacing:"0.04em",fontFamily:"JetBrains Mono",
            }}>
              {d}
              {i === today && (
                <div style={{width:5,height:5,borderRadius:"50%",background:D.blue,margin:"4px auto 0",boxShadow:`0 0 6px ${D.blue}`}}/>
              )}
            </div>
          ))}

          {/* Time slots */}
          {HOURS.map(h => (
            <Fragment key={h}>
              <div style={{
                padding:"6px 10px",borderBottom:`1px solid ${D.border}`,
                fontFamily:"JetBrains Mono",fontSize:10.5,color:D.textMuted,fontWeight:600,
                background:D.bgCard,display:"flex",alignItems:"flex-start",paddingTop:9,
                height:42,boxSizing:"border-box",
              }}>{h}</div>
              {DAYS.map((d,di) => {
                const res = filteredReservations.find(r => {
                  try {
                    return new Date(r.date).getDay()===di && coversHour(r,h)
                  } catch { return false }
                })
                const rm  = res ? rooms.find(x => x.id===res.roomId) : null
                const sc  = res?.status==="confirmed" ? D.blue : D.amber
                return (
                  <div key={d+h} style={{
                    padding:3,borderBottom:`1px solid ${D.border}`,borderLeft:`1px solid ${D.border}`,
                    height:42,boxSizing:"border-box",background:di===today?`${D.blue}04`:D.bgCard,
                  }}>
                    {res && rm && (
                      <div style={{
                        background:`${sc}10`,border:`1px solid ${sc}25`,
                        borderRadius:7,padding:"4px 7px",height:"100%",
                        borderLeft:`3px solid ${sc}`,
                        display:"flex",flexDirection:"column",justifyContent:"center",
                      }}>
                        <div style={{fontSize:10,color:sc,fontFamily:"JetBrains Mono",fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{rm.code}</div>
                        <div style={{fontSize:9.5,color:D.textMuted,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginTop:1}}>{res.purpose}</div>
                      </div>
                    )}
                  </div>
                )
              })}
            </Fragment>
          ))}

        </div>
      </div>
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// USERS PAGE
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function UsersPage({users, reservations, t, isRTL}) {
  const [search, setSearch] = useState("")
  const [role,   setRole]   = useState("all")

  const filtered = users.filter(u =>
    (role==="all" || u.role===role) &&
    (u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div dir={isRTL?"rtl":"ltr"} className={`anim-fadeUp ${isRTL?"ar":""}`} style={{padding:22}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginBottom:20,flexWrap:"wrap",gap:12}}>
        <div>
          <h2 style={{fontSize:20,fontWeight:800,letterSpacing:"-0.02em",marginBottom:3}} className="gradient-text">{t.users}</h2>
          <p style={{color:D.textMuted,fontSize:13}}>{filtered.length} utilisateur{filtered.length>1?"s":""}</p>
        </div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          <div style={{position:"relative"}}>
            <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:D.textMuted,fontSize:14,pointerEvents:"none"}}></span>
            <input className="inp" placeholder={t.search} value={search} onChange={e=>setSearch(e.target.value)} style={{paddingLeft:36,width:180}}/>
          </div>
          <select className="inp" value={role} onChange={e=>setRole(e.target.value)} style={{width:"auto",appearance:"none",cursor:"pointer",paddingRight:28}}>
            <option value="all">{t.all}</option>
            {["student","teacher","admin"].map(r => <option key={r} value={r}>{ROLE_ICONS[r]} {t[r]}</option>)}
          </select>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))",gap:14}}>
        {filtered.map(u => {
          const roleColor = ROLE_COLORS[u.role] || D.textSecondary
          const roleBg    = ROLE_BG[u.role]    || D.bgEl
          const uRes      = reservations.filter(r => r.userId===u.id)
          const confirmed = uRes.filter(r => r.status==="confirmed").length
          return (
            <div key={u.id} className="card card-hover" style={{padding:20}}>
              <div style={{display:"flex",alignItems:"flex-start",gap:14,marginBottom:16}}>
                <div style={{overflow:"hidden",flex:1}}>
                  <div style={{fontSize:14.5,fontWeight:800,color:D.textPrimary,letterSpacing:"-0.02em",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{u.name}</div>
                  <div style={{fontSize:11.5,color:D.textMuted,marginTop:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{u.email}</div>
                  <div style={{marginTop:6,display:"flex",gap:5,flexWrap:"wrap"}}>
                    <span className="tag" style={{background:roleBg,color:roleColor,border:`1px solid ${roleColor}30`,fontSize:11,fontWeight:700}}>{t[u.role]}</span>
                    {u.dept && <span className="tag" style={{background:D.bgEl,color:D.textSecondary,border:`1px solid ${D.border}`,fontSize:10.5}}> {u.dept}</span>}
                  </div>
                </div>
              </div>

              {u.bio && <div style={{fontSize:12,color:D.textMuted,marginBottom:14,fontStyle:"italic",borderLeft:`2px solid ${D.border}`,paddingLeft:10}}>"{u.bio}"</div>}

              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
                {[["Réservations",uRes.length,D.blue],[t.confirmed,confirmed,D.green]].map(([label,val,c]) => (
                  <div key={label} style={{background:D.bgEl,borderRadius:9,padding:"9px 11px",border:`1px solid ${D.border}`,textAlign:"center"}}>
                    <div style={{fontSize:20,fontWeight:800,color:c,letterSpacing:"-0.02em"}}>{val}</div>
                    <div style={{fontSize:10.5,color:D.textMuted,marginTop:2,fontWeight:500}}>{label}</div>
                  </div>
                ))}
              </div>

              <div style={{display:"flex",gap:6,flexWrap:"wrap",padding:"9px 11px",borderRadius:9,background:D.bgEl,border:`1px solid ${D.border}`}}>
                {u.phone && <span style={{fontSize:11,color:D.textMuted,display:"flex",alignItems:"center",gap:5}}><span></span>{u.phone}</span>}
                <span style={{fontSize:11,color:D.textMuted,display:"flex",alignItems:"center",gap:5,marginLeft:"auto"}}>
                  <span></span>{u.joined}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// STATS PAGE
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function StatsPage({rooms, reservations, users, t, isRTL}) {
  const avail = rooms.filter(r=>r.status==="available").length
  const oRate = Math.round(((rooms.length-avail)/rooms.length)*100)
  const conf  = reservations.filter(r=>r.status==="confirmed").length
  const pend  = reservations.filter(r=>r.status==="pending").length
  const canc  = reservations.filter(r=>r.status==="cancelled").length

  const topRooms = useMemo(() => {
    return rooms.map(r => ({
      ...r,
      resCount: reservations.filter(x => x.roomId===r.id).length
    })).sort((a,b) => b.resCount - a.resCount).slice(0,6)
  }, [rooms, reservations])

  return (
    <div dir={isRTL?"rtl":"ltr"} className={`anim-fadeUp ${isRTL?"ar":""}`} style={{padding:22,display:"flex",flexDirection:"column",gap:18}}>
      <div>
        <h2 style={{fontSize:20,fontWeight:800,letterSpacing:"-0.02em",marginBottom:3}} className="gradient-text">{t.stats}</h2>
        <p style={{color:D.textMuted,fontSize:13}}>Tableau de bord analytique en temps réel</p>
      </div>

      {/* KPI row */}
      <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
        <StatCard icon="" value={rooms.length}  label={t.totalRooms}  color={D.blue}   sub={`${rooms.length} salles`}/>
        <StatCard icon="" value={avail}          label={t.available}   color={D.green}  sub={`${oRate}% occupé`} trend={3}/>
        <StatCard icon="" value={`${oRate}%`}   label={t.occupancyRate} color={D.orange}/>
        <StatCard icon="" value={conf}           label={t.confirmed}   color={D.green}  trend={5}/>
        <StatCard icon="" value={pend}           label={t.pending}     color={D.amber}/>
        <StatCard icon="" value={users.length}  label={t.total}       color={D.purple}/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        {/* Room status breakdown */}
        <div className="card" style={{padding:20}}>
          <div style={{fontSize:11,color:D.textMuted,fontWeight:700,letterSpacing:"0.08em",marginBottom:18,fontFamily:"JetBrains Mono"}}>{t.byStatus.toUpperCase()}</div>
          {[["available",D.green,avail],["reserved",D.amber,rooms.filter(r=>r.status==="reserved").length],["occupied",D.red,rooms.filter(r=>r.status==="occupied").length]].map(([s,c,count]) => (
            <div key={s} style={{marginBottom:14}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div className={`status-dot ${s}`}/>
                  <span style={{fontSize:13,color:D.textSecondary,fontWeight:500}}>{t[s]}</span>
                </div>
                <span style={{fontSize:14,fontWeight:700,color:c,fontFamily:"JetBrains Mono"}}>{count}</span>
              </div>
              <ProgressBar value={count} max={rooms.length} color={c}/>
            </div>
          ))}
          <div style={{marginTop:18,padding:"14px",borderRadius:10,background:D.bgEl,border:`1px solid ${D.border}`,textAlign:"center"}}>
            <div style={{fontSize:34,fontWeight:900,color:D.orange,letterSpacing:"-0.04em"}}>{oRate}%</div>
            <div style={{fontSize:12,color:D.textMuted,marginTop:3,fontWeight:500}}>{t.occupancyRate}</div>
          </div>
        </div>

        {/* Users by role */}
        <div className="card" style={{padding:20}}>
          <div style={{fontSize:11,color:D.textMuted,fontWeight:700,letterSpacing:"0.08em",marginBottom:18,fontFamily:"JetBrains Mono"}}>{t.byRole.toUpperCase()}</div>
          {["student","teacher","admin"].map(role => {
            const count = users.filter(u=>u.role===role).length
            if (!count) return null
            const color = ROLE_COLORS[role] || D.textSecondary
            const av    = users.find(u=>u.role===role)?.avatar || ROLE_ICONS[role] || ""
            return (
              <div key={role} style={{marginBottom:13}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                  <div style={{display:"flex",alignItems:"center",gap:9}}>
                    <span style={{fontSize:15}}>{av}</span>
                    <span style={{fontSize:13,color:D.textSecondary,fontWeight:500}}>{t[role]}</span>
                  </div>
                  <span style={{fontSize:14,fontWeight:700,color,fontFamily:"JetBrains Mono"}}>{count}</span>
                </div>
                <ProgressBar value={count} max={users.length} color={color}/>
              </div>
            )
          })}
        </div>

        {/* Reservation breakdown */}
        <div className="card" style={{padding:20}}>
          <div style={{fontSize:11,color:D.textMuted,fontWeight:700,letterSpacing:"0.08em",marginBottom:18,fontFamily:"JetBrains Mono"}}>RÉSERVATIONS PAR STATUT</div>
          {[["confirmed",D.green,conf],["pending",D.amber,pend],["cancelled",D.red,canc]].map(([s,c,count]) => (
            <div key={s} style={{display:"flex",alignItems:"center",gap:14,padding:"12px 0",borderBottom:`1px solid ${D.border}`}}>
              <div style={{width:44,height:44,borderRadius:11,background:`${c}12`,border:`1px solid ${c}25`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>
                {s==="confirmed"?"":s==="pending"?"":""}
              </div>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:600,color:D.textPrimary,marginBottom:4}}>{t[s]}</div>
                <ProgressBar value={count} max={conf+pend+canc||1} color={c}/>
              </div>
              <div style={{fontSize:22,fontWeight:800,color:c,letterSpacing:"-0.03em",fontFamily:"JetBrains Mono"}}>{count}</div>
            </div>
          ))}
        </div>

        {/* Top rooms */}
        <div className="card" style={{padding:20}}>
          <div style={{fontSize:11,color:D.textMuted,fontWeight:700,letterSpacing:"0.08em",marginBottom:18,fontFamily:"JetBrains Mono"}}>TOP SALLES RÉSERVÉES</div>
          {topRooms.map((r, idx) => {
            const sc = r.status==="available" ? D.green : r.status==="reserved" ? D.amber : D.red
            return (
              <div key={r.id} style={{display:"flex",alignItems:"center",gap:12,padding:"9px 0",borderBottom:idx<topRooms.length-1?`1px solid ${D.border}`:"none"}}>
                <div style={{width:26,height:26,borderRadius:8,background:D.bgEl,border:`1px solid ${D.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:idx<3?D.amber:D.textMuted,fontFamily:"JetBrains Mono",flexShrink:0}}>
                  #{idx+1}
                </div>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,fontWeight:700,color:D.textPrimary,letterSpacing:"-0.01em"}}>{r.name}</div>
                  <div style={{fontSize:10.5,color:D.textMuted,marginTop:1}}>{r.code} · {r.capacity}p</div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div className={`status-dot ${r.status}`}/>
                  <span style={{fontSize:15,fontWeight:800,color:D.blueL,fontFamily:"JetBrains Mono"}}>{r.resCount}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// PROFILE PAGE
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function ProfilePage({user, t, onUpdate}) {
  const [form,  setForm]  = useState({name:user?.name||"", dept:user?.dept||"", phone:user?.phone||"", bio:user?.bio||""})
  const [saved, setSaved] = useState(false)
  const roleColor = ROLE_COLORS[user?.role] || D.textSecondary
  const roleBg    = ROLE_BG[user?.role]    || D.bgEl

  const save = () => {
    onUpdate(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2800)
  }

  return (
    <div dir="ltr" className="anim-fadeUp" style={{padding:22,maxWidth:700}}>
      <h2 style={{fontSize:20,fontWeight:800,letterSpacing:"-0.02em",marginBottom:20}} className="gradient-text">{t.profileTitle}</h2>

      {/* Profile banner */}
      <div style={{
        borderRadius:18,padding:"24px 26px",marginBottom:18,
        background:`linear-gradient(135deg, #0d1e38, #0a1628)`,
        border:`1px solid ${D.borderM}`,
        display:"flex",alignItems:"center",gap:20,flexWrap:"wrap",
        position:"relative",overflow:"hidden",
      }}>
        <div style={{position:"absolute",top:-40,right:-40,width:200,height:200,borderRadius:"50%",background:`radial-gradient(${roleColor}12,transparent)`,pointerEvents:"none"}}/>
        <div style={{
          width:76,height:76,borderRadius:20,flexShrink:0,fontSize:44,
          background:roleBg,border:`2px solid ${roleColor}40`,
          display:"flex",alignItems:"center",justifyContent:"center",
          boxShadow:`0 8px 24px ${roleColor}20, 0 0 40px ${roleColor}10`,
        }}>{user?.avatar || ROLE_ICONS[user?.role] || "👤"}</div>
        <div style={{flex:1}}>
          <h3 style={{fontSize:21,fontWeight:800,letterSpacing:"-0.03em",color:D.textPrimary,marginBottom:6}}>{user?.name}</h3>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            <span className="tag" style={{background:roleBg,color:roleColor,border:`1.5px solid ${roleColor}35`,fontSize:12.5,padding:"4px 14px",fontWeight:700}}>{t[user?.role]}</span>
            <span className="tag" style={{background:D.bgEl,color:D.textMuted,border:`1px solid ${D.border}`,fontSize:12}}>ID #{user?.id}</span>
            <span className="tag" style={{background:D.bgEl,color:D.textMuted,border:`1px solid ${D.border}`,fontSize:12}}> {user?.email}</span>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <div className="card" style={{padding:22,marginBottom:14}}>
        <div style={{fontSize:11,color:D.textMuted,fontWeight:700,letterSpacing:"0.08em",marginBottom:18,fontFamily:"JetBrains Mono"}}>INFORMATIONS PERSONNELLES</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
          {[
            ["name",     t.fullName,  "text", "1/-1"],
            ["dept",     t.dept,      "text", "auto"],
            ["phone",    t.phone,     "tel",  "auto"],
            ["bio",      "Bio",       "text", "1/-1"],
          ].map(([key, label, type, gc]) => (
            <div key={key} style={{gridColumn:gc}}>
              <label style={{fontSize:12,color:D.textSecondary,fontWeight:600,letterSpacing:"0.03em",display:"block",marginBottom:7}}>{label}</label>
              <input className="inp" type={type} value={form[key]||""} onChange={e => setForm(p => ({...p,[key]:e.target.value}))} placeholder={label}/>
            </div>
          ))}
        </div>
        <button className="btn" onClick={save} style={{
          marginTop:18,padding:"11px 26px",borderRadius:10,fontSize:14,fontWeight:700,letterSpacing:"-0.01em",
          background: saved ? D.greenG : `linear-gradient(135deg, ${D.blue}, ${D.blueD})`,
          color: saved ? D.green : "#fff",
          border: saved ? `1.5px solid ${D.green}40` : "none",
          boxShadow: saved ? `0 4px 16px rgba(16,185,129,0.3)` : `0 4px 16px rgba(255,255,255,0.4)`,
          transition:"all 0.3s",
        }}>{saved ? t.saveSuccess : t.save}</button>
      </div>

    </div>
  )
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ROOT APP
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export default function App() {
  const lang = "fr"
  const [user,     setUser]     = useState(null)
  const [users,    setUsers]    = useState(USERS_DATA)
  const [rooms,    setRooms]    = useState(ROOMS_DATA)
  const [reservations, setReservations] = useState(RES_DATA)
  const [view,     setView]     = useState("dashboard")
  const [selRoom, setSelRoom] = useState(null)
  const [sidebar, setSidebar] = useState(true)
  const [clock, setClock] = useState("")
  const [authLoading, setAuthLoading] = useState(true)

  const t     = LANG.fr
  const isRTL = false

  // Inject CSS
  useEffect(() => {
    let el = document.getElementById("edu-css")
    if (!el) {
      el = document.createElement("style")
      el.id = "edu-css"
      document.head.appendChild(el)
    }
    el.textContent = CSS
  }, [])

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("edu_token")
      if (!token) {
        setAuthLoading(false)
        return
      }
      try {
        const me = await apiFetch("/api/auth/me")
        setUser(me)
        await loadBackendState({ setUsers, setRooms, setReservations })
      } catch (err) {
        console.warn("Session restore failed", err)
        localStorage.removeItem("edu_token")
      } finally {
        setAuthLoading(false)
      }
    }
    restoreSession()
  }, [])

  // Prevent browser from storing/autofilling credentials fields
  useEffect(() => {
    const u = document.querySelector('input[type="email"], input[name="email"], input[autocomplete="email"]')
    const p = document.querySelector('input[type="password"], input[name="password"], input[autocomplete="current-password"], input[autocomplete="new-password"]')
    ;[u, p].forEach(el => {
      if (el) {
        el.setAttribute('autocomplete', 'off')
        el.setAttribute('autocorrect', 'off')
        el.setAttribute('spellcheck', 'false')
      }
    })
  }, [])

  // Live clock
  useEffect(() => {
    const tick = () => {
      const n = new Date()
      setClock(n.toLocaleTimeString(
        "fr-FR",
        {hour:"2-digit", minute:"2-digit", second:"2-digit"}
      ))
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  // Real-time simulation every 10s
  useEffect(() => {
    if (!user) return
    const id = setInterval(() => {
      setRooms(prev => prev.map(r => {
        if (Math.random() < 0.015) {
          const statuses = ["available","reserved","occupied"]
          const next = statuses[(statuses.indexOf(r.status) + 1) % 3]
          return {...r, status:next}
        }
        return r
      }))
    }, 10000)
    return () => clearInterval(id)
  }, [user])

  // Reserve a room
  const handleReserve = useCallback((data) => {
    const conflict = reservations.find(r =>
      r.roomId === data.roomId &&
      r.date   === data.date   &&
      r.status !== "cancelled" &&
      !(data.to <= r.from || data.from >= r.to)
    )
    if (conflict) return false
    const newRes = {
      id: Date.now(), ...data,
      userId: user?.id,
      status: user?.role === "admin" ? "confirmed" : "pending",
      note: data.note || "",
    }
    setReservations(prev => [newRes, ...prev])
    if (user?.role === "admin") {
      setRooms(prev => prev.map(r => r.id===data.roomId ? {...r,status:"reserved"} : r))
    }
    return true
  }, [reservations, user])

  // Approve / reject
  const handleUpdateStatus = useCallback((resId, status) => {
    setReservations(prev => prev.map(r => r.id===resId ? {...r,status} : r))
    const res = reservations.find(r => r.id===resId)
    if (!res) return
    if (status === "confirmed") setRooms(prev => prev.map(r => r.id===res.roomId ? {...r,status:"reserved"} : r))
    if (status === "cancelled") setRooms(prev => prev.map(r => r.id===res.roomId ? {...r,status:"available"} : r))
  }, [reservations])

  const handleLogin = useCallback(async (user) => {
    setUser(user)
    setSidebar(true)
    try {
      await loadBackendState({ setUsers, setRooms, setReservations })
    } catch (err) {
      console.error("Failed to load backend data after login", err)
    }
  }, [setUsers, setRooms, setReservations])

  const handleLogout = useCallback(() => {
    localStorage.removeItem("edu_token")
    setUser(null)
    setView("dashboard")
    setUsers(USERS_DATA)
    setRooms(ROOMS_DATA)
    setReservations(RES_DATA)
  }, [])

  const SIDEBAR_W = 220
  const ML = sidebar ? (isRTL ? 0 : SIDEBAR_W) : 0
  const MR = sidebar ? (isRTL ? SIDEBAR_W : 0) : 0

  if (authLoading) {
    return <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",color:D.textMuted}}>Chargement de la session...</div>
  }

  if (!user) {
    return (
      <AuthPage
        onLogin={handleLogin}
        t={t}
      />
    )
  }

  const VIEWS = {
    dashboard:    <Dashboard    user={user} rooms={rooms} reservations={reservations} users={users} t={t} isRTL={isRTL} lang={lang} setView={setView} setSelRoom={setSelRoom}/>,
    view3d:       <View3DPage   rooms={rooms} t={t} isRTL={isRTL} onRoomSelect={setSelRoom}/>,
    rooms:        <RoomsPage    rooms={rooms} t={t} isRTL={isRTL} onRoomSelect={setSelRoom}/>,
    reservations: <ReservationsPage reservations={reservations} rooms={rooms} users={users} user={user} t={t} isRTL={isRTL} onUpdateStatus={handleUpdateStatus}/>,
    schedule:     <SchedulePage user={user} reservations={reservations} rooms={rooms} t={t} isRTL={isRTL} lang={lang}/>,
    users:        user?.role==="admin" ? <UsersPage users={users} reservations={reservations} t={t} isRTL={isRTL}/> : null,
    stats:        user?.role==="admin" ? <StatsPage rooms={rooms} reservations={reservations} users={users} t={t} isRTL={isRTL}/> : null,
    profile:      <ProfilePage user={user} t={t} isRTL={isRTL} lang={lang} onUpdate={u => setUser(p => ({...p,...u}))}/>,
  }

  return (
    <div dir="ltr" className=""
      style={{minHeight:"100vh",background:D.bg,color:D.textPrimary,overflow:"hidden"}}>

      <Sidebar user={user} view={view} setView={setView} t={t} open={sidebar} setOpen={setSidebar}/>

      <TopBar
        user={user} t={t}
        onLogout={() => { setUser(null); setView("dashboard") }}
        toggle={() => setSidebar(p => !p)}
        clock={clock}
      />

      <main style={{
        marginLeft:ML, marginRight:MR, marginTop:54,
        height:"calc(100vh - 54px)", overflowY:"auto",
        transition:"margin 0.3s cubic-bezier(0.16,1,0.3,1)",
      }}>
        {VIEWS[view] || VIEWS.dashboard}
      </main>

      {/* Reservation modal */}
      {selRoom && (
        <ReservationModal
          room={selRoom} user={user} t={t} lang={lang}
          onClose={() => setSelRoom(null)}
          onConfirm={handleReserve}
        />
      )}

      {/* AI Chatbot */}
    </div>
  )
}
