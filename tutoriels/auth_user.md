# Tutoriel : Authentification JWT entre Symfony et Angular

Ce tutoriel explique comment mettre en place une authentification complète avec JWT entre un backend Symfony et un frontend Angular.

## Table des matières

1. [Configuration Backend (Symfony)](#1-configuration-backend-symfony)
2. [Configuration Frontend (Angular)](#2-configuration-frontend-angular)
3. [Résolution des problèmes CORS](#3-résolution-des-problèmes-cors)
4. [Test de l'application](#4-test-de-lapplication)

---

## 1. Configuration Backend (Symfony)

### 1.1 Installation des dépendances

```bash
composer require lexik/jwt-authentication-bundle
composer require nelmio/cors-bundle
```

### 1.2 Génération des clés JWT

```bash
php bin/console lexik:jwt:generate-keypair
```

### 1.3 Configuration de la sécurité (`config/packages/security.yaml`)

```yaml
security:
    password_hashers:
        Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface: 'auto'
    
    providers:
        app_user_provider:
            entity:
                class: App\Entity\User\User
                property: nni  # ou username, email, etc.
    
    firewalls:
        dev:
            pattern: ^/(_(profiler|wdt)|css|images|js)/
            security: false
        
        # Firewall pour l'authentification JWT
        api_login:
            pattern: ^/api/auth
            stateless: true
            json_login:
                check_path: /api/auth/login_check
                username_path: nni
                password_path: password
                success_handler: lexik_jwt_authentication.handler.authentication_success
                failure_handler: lexik_jwt_authentication.handler.authentication_failure
        
        # Firewall pour les routes API protégées
        api:
            pattern: ^/api/
            stateless: true
            provider: app_user_provider
            jwt: ~
        
        # Firewall pour l'authentification web classique
        main:
            lazy: true
            provider: app_user_provider
            form_login:
                login_path: app_login
                check_path: app_login
                enable_csrf: true
            logout:
                path: app_logout
    
    access_control:
        - { path: '^/api/auth', roles: PUBLIC_ACCESS }
        - { path: '^/api/', roles: IS_AUTHENTICATED_FULLY }
```

### 1.4 Configuration CORS (`config/packages/nelmio_cors.yaml`)

```yaml
nelmio_cors:
    defaults:
        origin_regex: true
        allow_origin: ['%env(CORS_ALLOW_ORIGIN)%']
        allow_methods: ['GET', 'OPTIONS', 'POST', 'PUT', 'PATCH', 'DELETE']
        allow_headers: ['Content-Type', 'Authorization']
        expose_headers: ['Link', 'Authorization']
        allow_credentials: true
        max_age: 3600
    paths:
        '^/api/':
            allow_origin: ['%env(CORS_ALLOW_ORIGIN)%']
            allow_headers: ['Content-Type', 'Authorization']
            allow_methods: ['GET', 'OPTIONS', 'POST', 'PUT', 'PATCH', 'DELETE']
            allow_credentials: true
            max_age: 3600
```

### 1.5 Variable d'environnement (`.env`)

```bash
CORS_ALLOW_ORIGIN='^https?://(localhost|127\.0\.0\.1)(:[0-9]+)?$'
```

### 1.6 Routes (`config/routes.yaml`)

```yaml
app_login_check:
    path: /api/auth/login_check
    methods: [POST]
```

### 1.7 Event Listener CORS (`src/EventListener/CorsListener.php`)

**Important** : Ce listener est nécessaire pour gérer les requêtes OPTIONS (preflight) avant que le firewall de sécurité ne les intercepte.

```php
<?php

namespace App\EventListener;

use Psr\Log\LoggerInterface;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\KernelEvents;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

class CorsListener implements EventSubscriberInterface
{
    public function __construct(private LoggerInterface $logger)
    {
    }

    public function onKernelRequest(RequestEvent $event): void
    {
        if (!$event->isMainRequest()) {
            return;
        }

        $request = $event->getRequest();

        // Only handle OPTIONS requests (CORS preflight)
        if ($request->getMethod() !== 'OPTIONS') {
            return;
        }

        // Only handle API requests
        if (!str_starts_with($request->getPathInfo(), '/api/')) {
            return;
        }

        $origin = $request->headers->get('Origin');
        
        // Validate origin (allow localhost on any port for development)
        $allowedOriginPattern = '/^https?:\/\/(localhost|127\.0\.0\.1)(:[0-9]+)?$/';
        if (!$origin || !preg_match($allowedOriginPattern, $origin)) {
            return;
        }

        // Create response for preflight
        $response = new Response();
        $response->headers->set('Access-Control-Allow-Origin', $origin);
        $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
        $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        $response->headers->set('Access-Control-Allow-Credentials', 'true');
        $response->headers->set('Access-Control-Max-Age', '3600');
        $response->setStatusCode(Response::HTTP_NO_CONTENT);

        $event->setResponse($response);
    }

    public static function getSubscribedEvents(): array
    {
        return [
            KernelEvents::REQUEST => ['onKernelRequest', 9999], // High priority
        ];
    }
}
```

> **Note** : Le listener est automatiquement enregistré grâce à l'autoconfiguration de Symfony.

---

## 2. Configuration Frontend (Angular)

### 2.1 Service d'authentification (`src/app/auth/auth.ts`)

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError } from 'rxjs';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private apiUrl = 'https://localhost:8000/api/auth/login_check';

  constructor(private http: HttpClient) {}

  login(nni: string, password: string) {
    return this.http.post(this.apiUrl, { nni, password }).pipe(
      tap((response: any) => {
        if (response.token) {
          localStorage.setItem('token', response.token);
        }
      }),
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  getUserInfo(): any {
    const token = localStorage.getItem('token');
    if (!token) return null;

    try {
      // Decode JWT token (base64 decode the payload part)
      const payload = token.split('.')[1];
      const decodedPayload = atob(payload);
      return JSON.parse(decodedPayload);
    } catch (error) {
      return null;
    }
  }

  logout(): void {
    localStorage.removeItem('token');
  }
}
```

### 2.2 Composant Login (`src/app/auth/login/login.ts`)

```typescript
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../auth';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-login',
  imports: [FormsModule, NgIf],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  nni: string = '';
  password: string = '';
  error: string = '';

  constructor(private auth: Auth, private router: Router) {}

  submit() {
    this.auth.login(this.nni, this.password).subscribe({
      next: () => this.router.navigate(['/']),
      error: () => this.error = "Identifiants invalides",
    });
  }
}
```

### 2.3 Template Login (`src/app/auth/login/login.html`)

```html
<div class="login-container">
  <form (ngSubmit)="submit()">
    <h2>Connexion</h2>
    
    <div class="form-group">
      <label for="nni">NNI</label>
      <input 
        type="text" 
        id="nni" 
        [(ngModel)]="nni" 
        name="nni" 
        required
      />
    </div>
    
    <div class="form-group">
      <label for="password">Mot de passe</label>
      <input 
        type="password" 
        id="password" 
        [(ngModel)]="password" 
        name="password" 
        required
      />
    </div>
    
    <p *ngIf="error" class="error">{{ error }}</p>
    
    <button type="submit">Se connecter</button>
  </form>
</div>
```

### 2.4 Composant Home avec gestion utilisateur (`src/app/home/home.ts`)

```typescript
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../auth/auth';
import { NgIf, DatePipe } from '@angular/common';

@Component({
  selector: 'app-home',
  imports: [NgIf, DatePipe],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  isLoggedIn = false;
  userInfo: any = null;

  constructor(
    private router: Router,
    private auth: Auth
  ) {}

  ngOnInit() {
    this.checkAuthStatus();
  }

  checkAuthStatus() {
    this.isLoggedIn = this.auth.isLoggedIn();
    if (this.isLoggedIn) {
      this.userInfo = this.auth.getUserInfo();
    }
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  logout() {
    this.auth.logout();
    this.isLoggedIn = false;
    this.userInfo = null;
  }
}
```

### 2.5 Template Home (`src/app/home/home.html`)

```html
<div class="home-container">
  <h1>Bienvenue sur TeamFlow</h1>
  
  <!-- Utilisateur non connecté -->
  <div *ngIf="!isLoggedIn">
    <p>Testez le login et la sécurité de l'application.</p>
    <div class="btn-group">
      <button class="btn-primary" (click)="goToLogin()">Se connecter</button>
    </div>
  </div>

  <!-- Utilisateur connecté -->
  <div *ngIf="isLoggedIn" class="user-info">
    <div class="welcome-message">
      <h2>👤 Bonjour {{ userInfo?.username || userInfo?.nni }} !</h2>
      <p class="role-badge" *ngIf="userInfo?.roles">
        🔒 {{ userInfo.roles[0] }}
      </p>
    </div>

    <div class="user-details">
      <p><strong>NNI:</strong> {{ userInfo?.username || userInfo?.nni }}</p>
      <p *ngIf="userInfo?.exp">
        <strong>Session expire:</strong> {{ userInfo.exp * 1000 | date:'short' }}
      </p>
    </div>

    <div class="btn-group">
      <button class="btn-secondary" (click)="logout()">🚪 Se déconnecter</button>
    </div>
  </div>
</div>
```

---

## 3. Résolution des problèmes CORS

### Problème : "Redirect is not allowed for a preflight request"

**Cause** : Symfony redirige automatiquement HTTP vers HTTPS, ce qui bloque les requêtes preflight CORS.

**Solutions** :

#### Option 1 : Utiliser HTTPS partout (recommandé)

1. Vérifier que Symfony utilise HTTPS :
```bash
curl -I http://localhost:8000
# Devrait retourner : HTTP/1.1 307 Temporary Redirect
```

2. Mettre à jour l'URL dans Angular pour utiliser HTTPS :
```typescript
private apiUrl = 'https://localhost:8000/api/auth/login_check';
```

3. Accepter le certificat auto-signé :
   - Ouvrir `https://localhost:8000` dans le navigateur
   - Accepter le certificat (Avancé → Continuer vers localhost)

#### Option 2 : Désactiver HTTPS en développement

```bash
symfony server:stop
symfony server:start --no-tls
```

Puis utiliser HTTP dans Angular :
```typescript
private apiUrl = 'http://localhost:8000/api/auth/login_check';
```

### Problème : Les requêtes OPTIONS sont bloquées

**Solution** : Le `CorsListener` créé à l'étape 1.7 résout ce problème en gérant les requêtes OPTIONS avant le firewall de sécurité.

---

## 4. Test de l'application

### 4.1 Démarrer Symfony

```bash
cd /path/to/symfony-project
symfony server:start
# ou
php -S localhost:8000 -t public
```

### 4.2 Démarrer Angular

```bash
cd /path/to/angular-project
ng serve
```

### 4.3 Tester l'authentification

1. Ouvrir `http://localhost:4200`
2. Cliquer sur "Se connecter"
3. Entrer les identifiants
4. Vérifier la redirection vers la home avec les infos utilisateur
5. Tester la déconnexion

### 4.4 Vérifier le token dans la console

```javascript
// Dans la console du navigateur
localStorage.getItem('token')
```

### 4.5 Décoder le token JWT

```javascript
// Dans la console du navigateur
const token = localStorage.getItem('token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log(payload);
```

---

## Points importants

### ✅ Checklist de sécurité

- [ ] Les clés JWT ne sont pas committées dans Git
- [ ] HTTPS est utilisé en production
- [ ] Les tokens sont stockés de manière sécurisée
- [ ] Les tokens ont une durée de vie limitée
- [ ] Les routes API sont protégées par le firewall JWT
- [ ] CORS est configuré pour autoriser uniquement les origines de confiance

### 🔧 Debug

Si l'authentification ne fonctionne pas :

1. **Vérifier les logs Symfony** :
```bash
tail -f var/log/dev.log
```

2. **Vérifier la console navigateur** :
   - Onglet Network pour voir les requêtes
   - Onglet Console pour les erreurs JavaScript

3. **Tester l'API avec cURL** :
```bash
curl -X POST https://localhost:8000/api/auth/login_check \
  -H "Content-Type: application/json" \
  -d '{"nni":"F07583","password":"your_password"}' \
  -k
```

4. **Vérifier les headers CORS** :
```bash
curl -X OPTIONS https://localhost:8000/api/auth/login_check \
  -H "Origin: http://localhost:4200" \
  -k -v
```

---

## Conclusion

Vous avez maintenant une authentification JWT complète entre Symfony et Angular avec :

- ✅ Backend Symfony sécurisé avec JWT
- ✅ Frontend Angular avec service d'authentification
- ✅ CORS configuré correctement
- ✅ Gestion des sessions utilisateur
- ✅ Interface utilisateur moderne

Pour aller plus loin, vous pouvez ajouter :
- Un intercepteur HTTP pour ajouter automatiquement le token JWT
- Un guard de route pour protéger les pages
- Un rafraîchissement automatique du token
- Une gestion des rôles utilisateur
