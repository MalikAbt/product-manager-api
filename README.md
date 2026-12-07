# Product Manager API

API REST de gestion d'un catalogue de produits : Node.js, Express, MySQL (mysql2), JWT et bcrypt.

## Prérequis
- Node.js 18 ou plus
- MySQL

## Installation

1. Cloner le dépôt puis installer les dépendances :
   ```bash
   npm install
   ```
2. Créer la base de données : démarrer MySQL, puis exécuter `database.sql` dans phpMyAdmin (onglet SQL).
3. Copier `.env.example` en `.env` et renseigner les valeurs (accès MySQL et `JWT_SECRET`).

## Lancement
```bash
node server.js
```
L'API est accessible sur http://localhost:3000

## Endpoints

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | /signup | public | Créer un compte |
| POST | /login | public | Se connecter (renvoie un JWT) |
| GET | /products | public | Lister les produits |
| GET | /products?inStock=true | public | Lister les produits en stock (bonus) |
| GET | /products/:id | public | Récupérer un produit |
| POST | /products | authentifié | Ajouter un produit |
| PUT | /products/:id | authentifié | Modifier un produit |
| DELETE | /products/:id | authentifié | Supprimer un produit |

Les routes authentifiées attendent l'en-tête : `Authorization: Bearer <token>`

### Exemple de corps (POST / PUT)
```json
{ "name": "Casque", "description": "Casque audio", "price": 89.5, "quantity": 10 }
```

### Règles de validation (400 sinon)
- `name` : chaîne non vide (obligatoire)
- `price` : nombre strictement positif (obligatoire)
- `quantity` : entier ≥ 0 (facultatif, 0 par défaut)
- `description` : chaîne (facultatif)

### Codes HTTP
200 OK · 201 Created · 204 No Content · 400 Bad Request · 401 Unauthorized · 404 Not Found · 409 Conflict · 500 Internal Server Error

## Captures des tests

### GET /products (public)
![GET public](screenshots/01-get-products-public.png)

### POST sans token → 401
![POST sans token](screenshots/02-post-sans-token-401.png)

### Login → token JWT
![Login](screenshots/03-login-token.png)

### POST avec token → 201
![POST avec token](screenshots/04-post-avec-token.png)

### Validation → 400
![Validation](screenshots/05-validation-400.png)

### Bonus : ?inStock=true 
![Bonus](screenshots/06-bonus-instockTrue.png)