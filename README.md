# Bug Tracker

[![CI](https://github.com/fatimaezzahra-enani/bug-tracker/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/fatimaezzahra-enani/bug-tracker/actions/workflows/ci.yml)

Application web de suivi de tickets et d'anomalies, réalisée avec Spring Boot et Angular.

## Aperçu de l'application

### Tableau de bord (Mode Clair)
![Tableau de bord Mode Clair](dashboard-light.png)

### Tableau de bord (Mode Sombre)
![Tableau de bord Mode Sombre](dashboard-dark.png)

### Authentification (JWT)
![Page de connexion](login.png)


## Documentation API (Swagger / OpenAPI)
![Documentation API Swagger UI](swagger-ui.png)

Une fois le backend démarré, l'interface interactive est disponible sur :
- **Swagger UI** : `http://localhost:8080/swagger-ui/index.html`
- **Spécification OpenAPI (JSON)** : `http://localhost:8080/v3/api-docs`

Pour tester les endpoints protégés :
1. Appelle `POST /api/auth/login` (ou `/api/auth/register`) et copie le jeton JWT retourné.
2. Clique sur **Authorize** en haut de la page et colle uniquement le jeton JWT (sans écrire `Bearer ` devant).
3. Exécute les routes (ex. `GET /api/tickets`).

## Structure

- `bugtracker-backend/` : API REST (Java 17, Spring Boot 3, Spring Security + JWT, Spring Data JPA, MySQL, H2 en mémoire pour les tests, JUnit 5 / Mockito)
- `bugtracker-frontend/` : interface Angular 21 (TypeScript, Signals) + Dockerfile / Nginx pour le déploiement
- `.github/workflows/ci.yml` : pipeline CI GitHub Actions (tests backend + build frontend)
- `docker-compose.yml` : orchestration complète (MySQL 8.0, backend Spring Boot, frontend Angular/Nginx)
- `.env.example` : modèle de variables d'environnement pour MySQL

## Fonctionnalités

- Authentification par JWT (inscription, connexion, déconnexion) et protection des routes
- Affichage de l'utilisateur connecté dans l'en-tête
- Tableau de bord avec les compteurs (total, ouverts, en cours, résolus, priorités hautes, taux de résolution)
- Création, modification et suppression de tickets (statut, priorité, assignation) avec confirmation avant suppression
- Recherche, filtres par statut et assigné, et tri
- Mode sombre sauvegardé dans le navigateur (`localStorage`), partagé entre le tableau de bord et la page de connexion

## Lancer avec Docker (Stack complète)

Toute la stack (MySQL 8.0, API Spring Boot et interface Angular servie par Nginx) est orchestrée depuis la racine du dépôt :

```bash
git clone https://github.com/fatimaezzahra-enani/bug-tracker.git
cd bug-tracker
```

Optionnel : copier `.env.example` vers `.env` pour personnaliser les identifiants MySQL (sinon des valeurs par défaut sont utilisées).

```bash
docker compose up -d --build
```

- **Frontend (Angular / Nginx) :** `http://localhost`
- **API Backend :** `http://localhost:8080`
- **MySQL :** port hôte `3307` (port interne `3306`, volume persistant `mysql_data`)
- **Vérifier l'état des conteneurs :** `docker compose ps`
- **Logs backend :** `docker compose logs -f backend`
- **Arrêter les conteneurs :** `docker compose down`

> **Note :** Le `Dockerfile` backend copie `bugtracker-backend/target/*.jar`. En cas de modification du code Java, recompiler d'abord le JAR (`cd bugtracker-backend && ./mvnw clean package -DskipTests && cd ..`) puis relancer `docker compose up -d --build backend`.


## Tester l'API

1. S'authentifier via `POST http://localhost:8080/api/auth/login` pour récupérer un token JWT.
2. Appeler les routes protégées (ex. `GET http://localhost:8080/api/tickets`) en ajoutant le header `Authorization: Bearer <token>`.

## Lancer le projet en local (hors Docker)

### Backend
Configurer la base MySQL dans `bugtracker-backend/src/main/resources/application.properties`, puis lancer :

```bash
cd bugtracker-backend
./mvnw spring-boot:run
```

### Tests unitaires et démarrage (Backend)
Les tests utilisent une configuration isolée dans `bugtracker-backend/src/test/resources/application.properties` avec **H2 en mémoire** (sans dépendre d'un serveur MySQL externe) et vérifient la sécurité JWT, les services et le chargement du contexte Spring. **MySQL** reste utilisé pour l'exécution réelle et Docker, tandis que **H2** est limité au scope `test` afin de garder la CI rapide et isolée :

```bash
cd bugtracker-backend
./mvnw test
```

### Frontend
```bash
cd bugtracker-frontend
npm install
ng serve
```
