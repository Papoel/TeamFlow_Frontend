# TeamFlow Frontend

Application frontend Angular pour TeamFlow avec authentification JWT contre un backend Symfony.

## 📋 Prérequis

- Node.js (version 18+)
- npm ou yarn
- Backend Symfony configuré avec JWT (voir tutoriel dans `tutoriels/auth_user.md`)

## 🚀 Installation

```bash
npm install
```

## 🔧 Configuration

L'application se connecte à l'API Symfony sur `https://localhost:8000` par défaut.

Pour modifier l'URL de l'API, éditer `src/app/auth/auth.ts` :

```typescript
private apiUrl = 'https://localhost:8000/api/auth/login_check';
```

## 💻 Serveur de développement

Pour démarrer le serveur de développement :

```bash
ng serve
```

Accéder à l'application sur `http://localhost:4200/`.

## ✨ Fonctionnalités

- ✅ **Authentification JWT** : Connexion sécurisée avec backend Symfony
- ✅ **Gestion de session** : Stockage du token JWT en localStorage
- ✅ **Décodage JWT** : Extraction automatique des informations utilisateur
- ✅ **Interface utilisateur moderne** : Design responsive avec gradients
- ✅ **Gestion des erreurs** : Messages d'erreur sur échec de connexion
- ✅ **Déconnexion** : Suppression du token et rafraîchissement de l'interface

## 📁 Structure du projet

```
src/
├── app/
│   ├── auth/
│   │   ├── auth.ts              # Service d'authentification
│   │   └── login/               # Composant de connexion
│   │       ├── login.ts
│   │       ├── login.html
│   │       └── login.scss
│   ├── home/                    # Page d'accueil
│   │   ├── home.ts
│   │   ├── home.html
│   │   └── home.scss
│   └── app.routes.ts            # Configuration des routes
└── tutoriels/
    └── auth_user.md             # Tutoriel complet Symfony + Angular
```

## 🔐 Authentification

### Connexion

1. Accéder à `/login`
2. Entrer NNI et mot de passe
3. Le token JWT est automatiquement stocké
4. Redirection vers la page d'accueil

### Déconnexion

Cliquer sur le bouton "Se déconnecter" pour :

- Supprimer le token du localStorage
- Réinitialiser l'interface

## 📚 Documentation

Un tutoriel complet pour configurer l'authentification JWT entre Symfony et Angular est disponible dans :

**`tutoriels/auth_user.md`**

Ce tutoriel couvre :

- Configuration backend Symfony (JWT, CORS, Security)
- Configuration frontend Angular (Service, Composants)
- Résolution des problèmes CORS
- Tests et debugging

## 🛠️ Développement

### Générer un nouveau composant

```bash
ng generate component component-name
```

Pour la liste complète des schematics disponibles :

```bash
ng generate --help
```

### Build de production

```bash
ng build
```

Les fichiers de build seront dans le répertoire `dist/`.

## 🔍 Debugging

### Vérifier le token JWT

Dans la console du navigateur :

```javascript
// Afficher le token
localStorage.getItem('token')

// Décoder le token
const token = localStorage.getItem('token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log(payload);
```

### Problèmes courants

**Erreur CORS** : Vérifier que le backend Symfony est configuré avec le `CorsListener` (voir `tutoriels/auth_user.md`)

**Connexion échoue** :

- Vérifier que le backend est démarré sur `https://localhost:8000`
- Accepter le certificat SSL auto-signé dans le navigateur
- Vérifier les identifiants

**Token non stocké** :

- Vérifier la console navigateur pour les erreurs
- Vérifier que la réponse de l'API contient bien `{token: "..."}`

## 🧪 Tests

### Tests unitaires

```bash
ng test
```

### Tests end-to-end

```bash
ng e2e
```

## 🚀 Déploiement

Pour déployer en production, assurez-vous de :

1. Mettre à jour l'URL de l'API dans `auth.ts`
2. Configurer HTTPS pour la production
3. Build de production : `ng build --configuration production`
4. Déployer le contenu du dossier `dist/`

## 📝 Technologies utilisées

- **Angular** 20.3.10
- **TypeScript**
- **RxJS** - Gestion des observables
- **SCSS** - Styles avec préprocesseur
- **JWT** - JSON Web Tokens pour l'authentification

## 👥 Contribuer

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 License

Ce projet est un projet privé interne.

## 📞 Support

Pour toute question ou problème, consulter le tutoriel complet dans `tutoriels/auth_user.md` ou contacter l'équipe de développement.

---

**Note** : Ce projet nécessite un backend Symfony configuré avec JWT pour fonctionner correctement. Voir le tutoriel pour la configuration complète.
