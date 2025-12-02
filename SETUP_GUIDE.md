# 🚀 Guide de Configuration Supabase & Déploiement

## 📋 Étape 1: Configuration de la Base de Données Supabase

### 1.1 Exécuter le Schéma SQL

1. Allez sur [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Sélectionnez votre projet: **smqkgawmljubcdcnjyus**
3. Dans le menu de gauche, cliquez sur **SQL Editor**
4. Cliquez sur **New Query**
5. Copiez tout le contenu du fichier `supabase-schema.sql`
6. Collez-le dans l'éditeur SQL
7. Cliquez sur **Run** (ou appuyez sur Ctrl+Enter)

✅ **Résultat attendu**: Toutes les tables seront créées avec succès.

### 1.2 Créer les Buckets de Stockage

1. Dans le menu de gauche, cliquez sur **Storage**
2. Créez les buckets suivants (cliquez sur **New bucket**):
   - `receipts` (pour les reçus de transactions)
   - `reimbursements` (pour les reçus de remboursements)
   - `avatars` (pour les photos de profil)
   - `logos` (pour le logo de l'application)

3. Pour chaque bucket, configurez les politiques:
   - Cliquez sur le bucket
   - Allez dans **Policies**
   - Ajoutez une politique **INSERT** et **SELECT** pour les utilisateurs authentifiés

### 1.3 Configurer l'Authentification

1. Dans le menu de gauche, cliquez sur **Authentication**
2. Allez dans **Providers**
3. Activez **Email** (déjà activé par défaut)
4. (Optionnel) Activez **Google** si vous voulez l'authentification Google

## 📋 Étape 2: Tester Localement

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) et testez:
- ✅ Inscription d'un nouvel utilisateur
- ✅ Connexion
- ✅ Création d'une transaction
- ✅ Création d'un membre

## 📋 Étape 3: Initialiser Git et Pousser sur GitHub

```bash
# Initialiser Git
git init

# Ajouter tous les fichiers
git add .

# Premier commit
git commit -m "Initial commit - SAS Contrôle Financier with Supabase"

# Créer un nouveau repo sur GitHub (via le site)
# Puis lier votre repo local:
git remote add origin https://github.com/VOTRE_USERNAME/sas-controle-financier.git

# Pousser le code
git branch -M main
git push -u origin main
```

## 📋 Étape 4: Déployer sur Render

### 4.1 Créer un Nouveau Web Service

1. Allez sur [https://render.com](https://render.com)
2. Connectez-vous et cliquez sur **New +** → **Web Service**
3. Connectez votre compte GitHub
4. Sélectionnez le repo **sas-controle-financier**

### 4.2 Configuration du Service

- **Name**: `sas-controle-financier`
- **Environment**: `Node`
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm run preview` (ou utilisez un serveur statique)

### 4.3 Variables d'Environnement

Ajoutez les variables suivantes dans **Environment**:

```
VITE_SUPABASE_URL=https://smqkgawmljubcdcnjyus.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNtcWtnYXdtbGp1YmNkY25qeXVzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzMyNTg3NzAsImV4cCI6MjA0ODgzNDc3MH0.sb_publishable_7_GwmScfSf_LWDRL5z2W3A_2f55Z0DF
```

### 4.4 Déployer

1. Cliquez sur **Create Web Service**
2. Render va automatiquement:
   - Cloner votre repo
   - Installer les dépendances
   - Builder l'application
   - La déployer

✅ **Votre application sera accessible à**: `https://sas-controle-financier.onrender.com`

## 📋 Étape 5: Configuration Post-Déploiement

### 5.1 Configurer les URLs de Redirection Supabase

1. Retournez sur Supabase Dashboard
2. Allez dans **Authentication** → **URL Configuration**
3. Ajoutez votre URL Render dans **Site URL**: `https://sas-controle-financier.onrender.com`
4. Ajoutez aussi dans **Redirect URLs**: `https://sas-controle-financier.onrender.com/**`

## 🎉 C'est Terminé !

Votre application est maintenant:
- ✅ Connectée à Supabase (base de données PostgreSQL)
- ✅ Versionnée sur GitHub
- ✅ Déployée sur Render
- ✅ Accessible publiquement

### Prochaines Étapes Recommandées

1. **Créer un utilisateur admin** via Supabase Dashboard
2. **Ajouter des données de test** (membres, transactions)
3. **Configurer un domaine personnalisé** sur Render (optionnel)
4. **Activer les sauvegardes automatiques** sur Supabase

---

## 🔧 Commandes Utiles

```bash
# Développement local
npm run dev

# Build de production
npm run build

# Prévisualiser le build
npm run preview

# Pousser les changements
git add .
git commit -m "Description des changements"
git push
```

**Note**: Render redéploiera automatiquement à chaque push sur GitHub ! 🚀
