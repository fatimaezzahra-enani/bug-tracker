# Bug Tracker

Application web de suivi de tickets et d'anomalies, réalisée avec Spring Boot et Angular.
## Aperçu de l'application

### Tableau de bord (Mode Clair)
![Tableau de bord Mode Clair](dashboard-light.png)

### Tableau de bord (Mode Sombre)
![Tableau de bord Mode Sombre](dashboard-dark.png)

### Authentification (JWT)
![Page de connexion](login.png)
## Structure

- `bugtracker-backend/` : API REST (Java 17, Spring Boot 3, Spring Security + JWT, Spring Data JPA, MySQL, JUnit 5 / Mockito)
- `bugtracker-frontend/` : interface Angular 21 (TypeScript, Signals)

## Fonctionnalités

- Authentification par JWT (inscription, connexion, déconnexion) et protection des routes
- Affichage de l'utilisateur connecté dans l'en-tête
- Tableau de bord avec les compteurs (total, ouverts, en cours, résolus, priorités hautes, taux de résolution)
- Création, modification et suppression de tickets (statut, priorité, assignation) avec confirmation avant suppression
- Recherche, filtres par statut et assigné, et tri
- Mode sombre sauvegardé dans le navigateur (`localStorage`), partagé entre le tableau de bord et la page de connexion

## Lancer avec Docker (Backend + MySQL)

Le backend Spring Boot et MySQL 8.0 sont conteneurisés (sans avoir besoin d'installer Java, MySQL ou un IDE en local) :

```bash
cd bugtracker-backend
docker compose up -d --build
```

- **Vérifier l'état des conteneurs :** `docker compose ps`
- **API Backend :** `http://localhost:8080`
- **MySQL :** port hôte `3307` (port interne `3306`, volume persistant)
- **Arrêter les conteneurs :** `docker compose down`

> Note : le frontend Angular n'est pas encore inclus dans `docker-compose.yml` ; il se lance en local ci-dessous.

## Tester l'API

1. S'authentifier via `POST http://localhost:8080/api/auth/login` pour récupérer un token JWT.
2. Appeler les routes protégées (ex. `GET http://localhost:8080/api/tickets`) en ajoutant le header `Authorization: Bearer <token>`.

## Lancer le projet en local

### Backend
Configurer la base MySQL dans `bugtracker-backend/src/main/resources/application.properties`, puis lancer :

```bash
cd bugtracker-backend
./mvnw spring-boot:run
```

### Tests unitaires (Backend)
Pour exécuter les tests unitaires (services et sécurité JWT) avec JUnit 5 et Mockito :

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
