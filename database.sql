-- Création de la base
CREATE DATABASE IF NOT EXISTS product_manager
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE product_manager;

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  quantity INT DEFAULT 0
);


CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(60) NOT NULL
);

-- Produits de test
INSERT INTO products (name, description, price, quantity) VALUES
  ('PS5', 'Pro', 59.99, 15),
  ('Iphone 25', 'Iphone 25 Pro Max', 3999.90, 0),
  ('Écran OLED', NULL, 949.00, 5);