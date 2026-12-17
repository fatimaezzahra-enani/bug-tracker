# Bug Tracker

Application web de suivi de tickets et d'anomalies, réalisée avec Spring Boot et Angular.

## Structure

- `bugtracker-backend/` : API REST (Spring Boot 3, Spring Security + JWT, Spring Data JPA, MySQL)
- `bugtracker-frontend/` : interface Angular (TypeScript, Signals)

## Fonctionnalités

- Authentification par JWT (inscription, connexion, déconnexion) et protection des routes
- Affichage de l'utilisateur connecté dans l'en-tête
- Tableau de bord avec les compteurs (total, ouverts, en cours, résolus, priorités hautes, taux de résolution)
- Création, modification et suppression de tickets (statut, priorité, assignation) avec confirmation avant suppression
- Recherche, filtres par statut et assigné, et tri
- Mode sombre sauvegardé dans le navigateur (`localStorage`), partagé entre le tableau de bord et la page de connexion

## Lancer le projet en local

### Backend
Configurer la base MySQL dans `bugtracker-backend/src/main/resources/application.properties`, puis lancer :

```bash
cd bugtracker-backend
./mvnw spring-boot:run