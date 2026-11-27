# Bug Tracker — Application Full-Stack

Application web full-stack de suivi de tickets et de gestion d'anomalies.

## Structure du projet
- `bugtracker-frontend/` : interface Angular (Signals, TypeScript)
- `bugtracker-backend/` : API REST avec Spring Boot, Spring Data JPA et MySQL

## Fonctionnalités en place
- Tableau de bord avec indicateurs (total, ouverts, en cours, résolus, priorités hautes, taux de résolution)
- Création, modification et suppression de tickets (CRUD) avec statut, priorité et assignation
- Recherche textuelle, filtres (statut, assigné) et tri dynamique
- Mode sombre

## Améliorations prévues
- Authentification et contrôle d'accès (Spring Security)
- Tests unitaires et d'intégration