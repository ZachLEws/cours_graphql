# Lab — Comparer une API REST et une API GraphQL

Vous recevez une application de blogue complète (frontend React + API REST). Votre travail : construire
l'API **GraphQL** équivalente, la brancher au frontend, puis **mesurer** les différences avec REST.

## 1. Prérequis

* [Docker Desktop](https://www.docker.com/products/docker-desktop/) (ou Docker Engine + Compose v2)
* Un accès Internet (l'application appelle deux API publiques externes, sans clé)

Vous n'avez **pas** besoin d'installer Node.js, React ni quoi que ce soit d'autre.

## 2. Lancer le projet

Depuis la racine du projet :

```bash
docker compose up --build
```

La première fois, la construction de l'image prend quelques minutes. Ensuite :

| Service | Adresse |
|---------|---------|
| Application (frontend React) | http://localhost:5173 |
| API REST | http://localhost:4000/api/posts |
| API GraphQL + GraphiQL | http://localhost:4001/graphql |

Pour arrêter : `Ctrl + C`, puis `docker compose down`.

**Avec VS Code (recommandé)** : installez l'extension *Dev Containers*, ouvrez le dossier du projet, puis
`Ctrl + Shift + P` → `Dev Containers: Reopen in Container`. VS Code construit l'image, démarre les trois
services et vous place dans le conteneur : votre terminal et vos extensions s'y trouvent déjà.

Le code est partagé avec le conteneur : **modifiez les fichiers avec votre éditeur habituel** et les
serveurs redémarrent automatiquement (aucune reconstruction nécessaire). Reconstruisez avec
`docker compose up --build` seulement si vous modifiez un `package.json`.

## 3. Structure du projet

```
Dockerfile, docker-compose.yml     Environnement (ne pas modifier)
.devcontainer/                     Configuration VS Code Dev Containers (ne pas modifier)
backend-rest/                      API REST Express (fournie, ne pas modifier)
  data.js                          Données en mémoire (200 utilisateurs, 1 000 articles, 5 000 commentaires)
  server.js                        Routes REST
backend-graphql/                   VOTRE API GraphQL (GraphQL Yoga)
  package.json                     Dépendances déjà déclarées (graphql, graphql-yoga, dataloader)
                                   → tous les autres fichiers sont à créer par vous (voir ci-dessous)
frontend/
  src/api/index.js                 Contrat de données entre l'interface et les API
  src/api/rest.js                  Accès aux données via REST (fourni)
  src/api/graphql.js               Accès aux données via GraphQL  ← à compléter
  src/api/tracker.js               Mesure des requêtes réseau (fourni)
  src/views.jsx, App.jsx, ...      Interface (fournie)
```

### Le dossier `backend-graphql/` est vide

Il ne contient que `package.json`. C'est à vous de créer, au fil du lab, les fichiers suivants
(les consignes du lab donnent le contenu attendu) :

| Fichier | Rôle |
|---------|------|
| `server.js` | Démarre le serveur GraphQL Yoga sur le port **4001** |
| `schema.graphql` | Le schéma SDL |
| `resolvers.js` | Les résolveurs |
| `context.js` | Le contexte de chaque requête (appels à l'API REST, DataLoader) |
| `externes.js` | Les appels aux API externes (Open-Meteo, REST Countries) |

Tant que `server.js` n'existe pas, le terminal reste en attente : c'est normal, le frontend et l'API REST
fonctionnent déjà. Dès que vous créez `server.js`, le serveur GraphQL démarre tout seul.
Si les dépendances de `package.json` ne sont pas détectées, voir la section Dépannage.

## 4. Utiliser l'application

* Le bouton **REST / GraphQL** en haut à droite choisit la source des données.
  Tant que `graphql.js` n'est pas complété, le mode GraphQL affiche une erreur : c'est normal.
* Le **panneau noir en bas** affiche, pour la vue courante : le nombre de requêtes, la taille des
  réponses (corps décompressé) et la durée totale. Les lignes jaunes sont des appels aux API externes.
* Pages à comparer : **Articles** (fil d'actualité), **profil d'un auteur** (clic sur un nom),
  **détail d'un article**, **Écrire** (création) et la **recherche**.
* Le profil de *Léa Tremblay* a volontairement une ville introuvable : il sert à tester les erreurs partielles.

### API REST (référence)

| Route | Rôle |
|-------|------|
| `GET /api/users`, `GET /api/users/:id` | Utilisateurs (tous les champs) |
| `GET /api/users/:id/posts` | Articles d'un utilisateur |
| `GET /api/posts`, `GET /api/posts/:id` | Articles |
| `GET /api/posts/:id/comments` | Commentaires d'un article |
| `POST /api/posts` | Créer un article `{ titre, corps, lieu, auteurId }` |
| `GET /api/search?q=...` | Recherche (utilisateurs et articles mélangés, champ `type`) |
| `GET /api/users?ids=u-1,u-2` · `?courriel=...` | Lecture groupée / filtre |
| `GET /api/posts?auteurIds=u-1,u-2` · `GET /api/comments?articleIds=a-1,a-2` | Lectures groupées (utiles pour le batching) |

### API externes

| API | Utilisation |
|-----|-------------|
| [Open-Meteo](https://open-meteo.com/) | Géocodage de la ville, puis météo actuelle (2 appels en cascade). Utilisé pour la météo du **lieu de chaque article** (fil et détail) et celle de la ville de l'auteur (profil) |
| [REST Countries](https://restcountries.com/) | Nom, capitale, drapeau et population du pays (1 appel) |

### Outils utiles

* **GraphiQL** : http://localhost:4001/graphql (éditeur de requêtes avec autocomplétion et documentation)
* **Logs du terminal** : les trois services y écrivent, préfixés `[rest]`, `[graphql]` et `[front]`
* **Outils de développement du navigateur** (onglet Réseau) pour valider les mesures du panneau

La requête GraphQL `articles` sans argument retourne tous les articles; `utilisateurs` retourne tous les utilisateurs et `commentaires` tous les commentaires. Le fil GraphQL charge donc tous les articles. GraphQL ne renvoie que les champs nommés dans la requête. Pour récupérer en une fois tous les enregistrements et les champs de `data.js` depuis le frontend, utilisez `apis.graphql.getAllData()`.

## 5. Dépannage

| Problème | Solution |
|----------|----------|
| `port is already allocated` | Un autre programme utilise 5173, 4000 ou 4001 : fermez-le, ou changez le port de gauche dans `docker-compose.yml` |
| Les modifications ne sont pas détectées (Windows) | Placez le projet dans le système de fichiers WSL2 (ex. `~/lab-graphql`), pas dans `C:\...` |
| Météo ou pays « Indisponible » partout | Vérifiez votre connexion Internet / le réseau de l'école (accès à `open-meteo.com` et `restcountries.com`) |
| `additional privileges requested: pass "--allow=fs.read=..."` en ouvrant dans un conteneur | Mettez à jour le projet avec la dernière version de `.devcontainer/devcontainer.json`, ou définissez la variable d'environnement Windows `BUILDX_BAKE_ENTITLEMENTS_FS=0` puis redémarrez VS Code |
| Dépendances manquantes après un changement de `package.json` | `docker compose down -v` puis `docker compose up --build` |
