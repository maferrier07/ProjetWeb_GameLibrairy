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

- Node.js v26
- Express 5.3.0
- Sqlite 3.54.1
- Drizzle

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

URL de l'application une fois lancée : http://localhost:8080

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

F3 - Page de détail avec ses informations liées à l'entité A : http://localhost:8080/games/1

F4 - Modification de tous les champs de l'entité A : http://localhost:8080/modifyGame/1

F5 - Suppression de l'entité A : http://localhost:8080/delete/game/1

F6 - Création de l'entité B : http://localhost:8080/addeditor

F7 - Liste de tous les élements de l'entité B : http://localhost:8080/editors

F8 - Page de détail de l'élement B : http://localhost:8080/editors/1

F9 - Modification de l'entité B : http://localhost:8080/modifyEditor/1

F10 - Suppression de l'entité B : http://localhost:8080/delete/editor/1

F11 - Les pages qui listent les relations 1-N : 
- http://localhost:8080/editors/1
- http://localhost:8080/tags


F12 - 

F13 - Des éléments qui sont mis en avant sur la page d'accueil : http://localhost:8080/

F14 - Ajouter ou retirer la mise en avant d'un élément : http://localhost:8080/games

N1 - Une navigation principale présente sur toutes les pages : http://localhost:8080/

N2 - Tous les élements sont cliquables : http://localhost:8080/games

N3 - Tous les listes sont triées par un ordre alphabétique ou autre : http://localhost:8080/games

N4 - Aucune erreur ne provoque une page blanche : 