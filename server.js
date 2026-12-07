// server.js
// 1. Charger les variables d'environnement (EN PREMIER, avant le reste)
require('dotenv').config();

// 2. Imports
const express = require('express');
const pool = require('./db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const authMiddleware = require('./authMiddleware');

// 3. Application
const app = express();
app.use(express.json());

// Validation d'un produit : renvoie un message d'erreur, ou null si tout est valide
function validateProduct({ name, description, price, quantity }) {
  if (typeof name !== 'string' || name.trim() === '') {
    return 'Le champ "name" est obligatoire et doit être une chaîne non vide.';
  }
  if (description !== undefined && description !== null && typeof description !== 'string') {
    return 'Le champ "description" doit être une chaîne de caractères.';
  }
  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) {
    return 'Le champ "price" est obligatoire et doit être un nombre strictement positif.';
  }
  if (quantity !== undefined && (!Number.isInteger(quantity) || quantity < 0)) {
    return 'Le champ "quantity" doit être un entier positif ou nul.';
  }
  return null;
}

// 4. Test de connexion à MySQL
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('Connexion à MySQL établie avec succès');
    connection.release();
  } catch (err) {
    console.error('Erreur de connexion à la base MySQL :', err.message);
    process.exit(1);
  }
})();

// 5. Routes
app.get('/', (req, res) => {
  res.json({ message: 'Bienvenue sur Product Manager API' });
});

// POST /signup : créer un compte
app.post('/signup', async (req, res) => {
  const { username, password } = req.body;

  if (
    typeof username !== 'string' || username.trim() === '' ||
    typeof password !== 'string' || password.length < 6
  ) {
    return res.status(400).json({ error: 'Username non vide requis, mot de passe d’au moins 6 caractères.' });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (username, password_hash) VALUES (?, ?)',
      [username.trim(), hash]
    );
    res.status(201).json({ id: result.insertId, username: username.trim() });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Username déjà utilisé.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// POST /login : se connecter et recevoir un JWT
app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Username et mot de passe requis.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, password_hash FROM users WHERE username = ?',
      [username]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Identifiants invalides.' });
    }

    const valid = await bcrypt.compare(password, rows[0].password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Identifiants invalides.' });
    }

    const token = jwt.sign(
      { userId: rows[0].id, username },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// GET /products : lister les produits
app.get('/products', async (req, res) => {
  try {
    let sql = 'SELECT * FROM products';
    if (req.query.inStock === 'true') {
      sql += ' WHERE quantity > 0';
    }
    const [rows] = await pool.query(sql);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /products/:id : un produit
app.get('/products/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Produit non trouvé.' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /products : ajouter un produit
app.post('/products', authMiddleware, async (req, res) => {
  const error = validateProduct(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { name, description, price, quantity } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO products (name, description, price, quantity) VALUES (?, ?, ?, ?)',
      [name.trim(), description ?? null, price, quantity ?? 0]
    );
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /products/:id : modifier un produit
app.put('/products/:id', authMiddleware, async (req, res) => {
  const error = validateProduct(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { name, description, price, quantity } = req.body;
  try {
    const [result] = await pool.query(
      'UPDATE products SET name = ?, description = ?, price = ?, quantity = ? WHERE id = ?',
      [name.trim(), description ?? null, price, quantity ?? 0, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Produit non trouvé.' });
    }
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /products/:id : supprimer un produit
app.delete('/products/:id', authMiddleware, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Produit non trouvé.' });
    }
    res.sendStatus(204);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



// 6. Démarrage du serveur
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Serveur démarré sur le port ${port}`);
});