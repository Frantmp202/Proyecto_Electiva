CREATE DATABASE IF NOT EXISTS turismo CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE turismo;

CREATE TABLE IF NOT EXISTS places (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  image VARCHAR(512)
);

CREATE TABLE IF NOT EXISTS reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(100),
  notes TEXT,
  items TEXT, -- JSON string con items
  total DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inserta 10 destinos de ejemplo:
INSERT INTO places (title, description, price, image) VALUES
('Paris, Francia','Ciudad del amor y la gastronomía.',1200,"//img/paris.jpg"),
('Nueva York, USA','La ciudad que nunca duerme.',1100,"//img/newyork.jpg"),
('Roma, Italia','Historia, arte y comida increíble.',1000,"//img/roma.jpg"),
('Tokio, Japón','Tren bala, modernidad y tradición.',1500,"//img/tokyo.jpg"),


-- ============================
-- PostgreSQL (ejecuta en psql)
-- ============================
-- CREATE DATABASE turismo;
-- \c turismo

CREATE TABLE IF NOT EXISTS places (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL,
  image VARCHAR(512)
);

CREATE TABLE IF NOT EXISTS reservations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(100),
  notes TEXT,
  items TEXT, -- JSON string
  total NUMERIC(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);