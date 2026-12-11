# Art DZ — Application Mobile E-Commerce

- **Étudiant :** [Ton Nom et Prénom]
- **Établissement :** Higher National School of Advanced Technologies (ENSTA) — SS/IA (Semestre 1, 2026)
- **Module :** WAMD — TD/TP 5

## Description de l'application
Application mobile e-commerce dédiée à l'artisanat algérien (**Art DZ**). Elle constitue la déclinaison mobile de la plateforme web développée lors des TP 2 à 4, en réutilisant exactement le même backend REST Node.js/Express, le système d'authentification JWT et la base de données MongoDB.

## Technologies utilisées
- **Framework mobile :** React Native, Expo (SDK 58), Expo Router
- **Langage :** JavaScript (ES2023)
- **Gestion d'état & appels API :** Redux Toolkit, RTK Query
- **Persistance & Sécurité :** expo-secure-store (jeton JWT), @react-native-async-storage/async-storage (panier et favoris)
- **Interface & Médias :** expo-image, expo-haptics, @expo/vector-icons, Google Fonts (*Young Serif*, *DM Sans*)
- **Backend existant :** Node.js, Express.js, MongoDB, Mongoose, Zod, JWT

## API utilisée
- **URL de base :** https://onrender.com
- **Endpoints principaux :**
  - `GET /products` : liste paginée des produits (paramètres `page`, `limit`, `category`, `q`, `sort`)
  - `GET /products/:id` : détail d'un produit par identifiant MongoDB
  - `POST /auth/register` & `POST /auth/login` : inscription et connexion utilisateur
  - `GET /auth/me` : vérification de la session et récupération du rôle au démarrage
  - `POST /products`, `PUT /products/:id`, `DELETE /products/:id` : gestion du catalogue (administrateur)

## Fonctionnalités principales
- **Accueil :** Bannière éditoriale, navigation rapide par catégories, sélection de pièces vedettes et nouveautés, rafraîchissement au glissement (*Pull-to-Refresh*).
- **Explorer :** Grille à 2 colonnes (`FlatList`), recherche en temps réel avec temporisation (*debounce*), filtrage par catégorie, tri (nouveautés, prix croissant/décroissant) et défilement infini.
- **Détail produit :** Galerie photo interactive avec miniatures, disponibilité en stock, matériaux et dimensions, suggestions de produits similaires et barre fixe d'ajout au panier.
- **Favoris & Panier :** Sauvegarde persistante locale, gestion des quantités (max 10 ou stock disponible), calcul dynamique du total en Dinar Algérien (DA) et validation de commande protégée par authentification.
- **Profil & Administration :** Authentification JWT sécurisée, déconnexion automatique sur erreur 401, et interface d'administration complète (création, modification et suppression de produits).

## Architecture et sécurité
- **Stockage sécurisé :** Le jeton JWT est stocké exclusivement dans `expo-secure-store` (Keystore matériel Android) et n'est jamais écrit dans `AsyncStorage` ni affiché dans les logs.
- **Validation des données :** Validation des entrées côté client alignée sur les schémas Zod du serveur et vérification du format des identifiants reçus dans les routes dynamiques.
- **Notes techniques :** Le *certificate pinning* n'est pas activé car il requiert un build natif incompatible avec Expo Go et bloque l'application lors du renouvellement du certificat serveur. De même, l'obfuscation du bundle client ne remplace pas les contrôles d'autorisation côté serveur (`authenticate` et `requireAdmin`).

## Instructions d'installation et d'exécution
1. Cloner le dépôt et accéder au dossier mobile :
   ```bash
   cd mobile
   ```
2. Configurer les variables d'environnement :
   ```bash
   cp .env.example .env
   ```
3. Installer les dépendances et lancer le serveur Expo :
   ```bash
   npm install
   npx expo start --lan -c
   ```
4. Scanner le QR code affiché dans le terminal avec l'application Expo Go sur un smartphone Android (ou lancer sur émulateur Android).

## Déploiement (APK Android)
- **Lien de téléchargement APK (EAS Build) :** [Télécharger Art DZ (.apk)](https://expo.dev)
- **Backend API (Render) :** https://onrender.com
