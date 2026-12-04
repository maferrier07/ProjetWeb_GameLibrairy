# ProjetWeb_GameLibrairy

## Présentation

L'application est une bibliothèque de jeux vidéo, permettant d'administrer ces jeux et d'avoir accès à un espace organisé pour retrouver simplement ce que l'on a apprécié.

## Stack technique

Langage, framework, base de données et principales librairies :

- Langage : HTML, CSS, JavaScript
- Framework : 
- Base de données : SQLite
- Librairies : NodeJS
               - Express
               - sqlite
               - drizzle

## Prérequis

Ce qu'il faut installer sur la machine, avec les versions (ex : Node.js 22, Python 3.12, Docker…).

## Lancement

Les commandes exactes, dans l'ordre, à exécuter depuis un clone vierge du dépôt :

```bash
git clone https://github.com/maferrier07/ProjetWeb_GameLibrairy.git
cd ./ProjetWeb_GameLibrairy
# installation des dépendances
npm run initProject
npm run initDB
npm run testDB
# démarrage
npm start
```

URL de l'application une fois lancée : http://localhost:XXXX

## Comptes de test

L'application ne contient aucune interface de connexion et aucun compte. 

## Correspondance avec le sujet

Pour chaque exigence (D1 à D4, F1 à F14, N1 à N4), la page, l'URL ou le fichier où on peut la vérifier.
Indiquez aussi quelles sont vos entités A et B, vos relations 1-N, votre relation N-N et ce que contient votre seed.

D1 - Les 3 entités métiers : http://localhost:8080/modify

D2 - Les 2 relations 1-N :  
- http://localhost:8080/editors 
- http://localhost:8080/games

D3 - Le relation N-N : http://localhost:8080/tags

D4 - Le seed de la base de données : \db\exampleBD.js


F1 - Création de l'entité A : http://localhost:8080/addgame

F2 - Liste de tous les éléments de l'entité A : http://localhost:8080/games

F3 - Page de détail avec ses informations liées à l'entité A : http://localhost:8080/games/33

F4 - Modification de tous les champs de l'entité A : http://localhost:8080/modifyEditor/33

F5 - Suppression de l'entité A : http://localhost:8080/delete/editor/33
