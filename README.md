# todo-app

TP 4 Angular : application full stack MEAN (MongoDB, Express.js, Angular, Node.js) pour gérer une liste de tâches.

- `todo-services/` : backend Node.js + Express, API REST sur le port 3000, base MongoDB `tododb`
- `todo-app/` : frontend Angular (port 4200), relié au backend par un proxy (`/api` → `http://localhost:3000`)

## Fonctionnalités

- Liste des tâches avec une icône verte (faite) ou rouge (pas faite)
- Détails d'une tâche dans une fenêtre modale, avec changement de l'état done / not done
- Ajout d'une tâche (formulaire orienté template) et modification (même formulaire, pré-rempli)
- Suppression d'une tâche (avec confirmation)
- Connexion avec un formulaire réactif : le token est enregistré dans le localStorage, les pages ne sont accessibles qu'avec un token, le bouton « Sign in » devient « Sign out »
- Directive `appTodo` : ombre sur une tâche au passage de la souris
- Pipe `todo` : contour rouge pour les tâches dont l'échéance est à moins de 2 jours

## Design

- Style inspiré des comics (contours noirs épais, trames de points, police Bangers), aux couleurs rose, blanc et beige
- Logo au centre ; sur téléphone, barre en bas avec **Todos**, un gros bouton **+** (nouvelle tâche) et le son ; sur PC, la même barre devient un dock centré en bas
- Icône de profil en haut à droite : menu avec **Sign in** ou **Sign out**
- Le rond ✓ / ✗ devant chaque tâche est cliquable pour la cocher ou la décocher
- Étiquette **Due soon** (échéance dans moins de 2 jours) ou **Late!** (échéance passée)
- Sons discrets : petit clic sur les boutons et léger souffle au survol d'une tâche (bouton pour couper le son)

## Lancer le projet

Il faut Node.js et MongoDB Community (le serveur doit tourner sur `mongodb://127.0.0.1:27017`).

### 1. Backend

```
cd todo-services
npm install
npm run seed
npm start
```

`npm run seed` vide puis remplit les collections `todos` (exemples de `seed/todos.json`) et `users`.
L'API est sur http://localhost:3000/api. Pour changer l'adresse de MongoDB ou le port, copier `.env.example` en `.env`.

### 2. Frontend (dans un deuxième terminal)

```
cd todo-app
npm install
npm start
```

L'application est sur http://localhost:4200

Compte de test : `mail@gmail.com` / `bingo` (l'utilisateur d'exemple de l'énoncé), ou le bouton **Visit as guest** pour entrer sans mot de passe

### Tests

```
cd todo-app
npm test
```

## API (todo-services)

| Méthode | Route | Rôle |
|---|---|---|
| POST | `/api/login` | connexion `{ login, password }` → `{ id, login, token }` (401 si incorrect) |
| POST | `/api/login/guest` | connexion invité (compte `guest@todo.app` créé par le seed) |
| GET | `/api/todos` | liste des tâches |
| GET | `/api/todos/:id` | une tâche (404 si elle n'existe pas) |
| POST | `/api/todos` | ajout d'une tâche (l'id est auto-incrémenté) |
| PUT | `/api/todos/:id` | modification d'une tâche |
| DELETE | `/api/todos/:id` | suppression d'une tâche |

Les routes `/api/todos` demandent l'en-tête `Authorization: Bearer <token>` (401 sinon).

## Pages

- `/login` : connexion
- `/todos` : liste des tâches
- `/todos/new` : liste avec le formulaire « New task » ouvert

## Postman

Les requêtes de test de l'API sont dans `postman/todo-services.postman_collection.json` (lancer « Login » en premier : le token est gardé dans une variable).

## Choix par rapport à l'énoncé

- Les utilisateurs sont dans la collection MongoDB `users` (et non dans un fichier `db.json`), avec une route `POST /api/login`.
- Ajout avec `POST` et modification avec `PUT` (REST), au lieu de `put` / `post` dans l'énoncé.
- Une route d'ajout `POST /api/todos` a été ajoutée au controller.
- Angular récent (composants standalone) : routage dans `app.routes.ts` au lieu de `app.module.ts`.
- Bootstrap est importé avec `@import "bootstrap/dist/css/bootstrap.css"` (le chemin `node_modules/...` n'est pas accepté par le build actuel d'Angular).
- `mongoose-sequence` ne fonctionne pas encore avec Mongoose 9 : Mongoose 8 est utilisé.
- Le pipe `todo` ne met pas de contour rouge sur une tâche déjà faite.
- Ajout (hors énoncé) : bouton « Visit as guest » pour un accès rapide avec un compte invité.
- Les mots de passe sont stockés en clair, comme dans l'énoncé (à ne pas faire en production).
