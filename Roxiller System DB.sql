
CREATE DATABASE store_rating_system;
USE store_rating_system;


CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  address VARCHAR(400),
  password VARCHAR(255),
  role ENUM('user','owner','admin') DEFAULT 'user'
);

CREATE TABLE stores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  address VARCHAR(400),
  owner_id INT,
  owner_email VARCHAR(100),
  FOREIGN KEY (owner_id) REFERENCES users(id),
  FOREIGN KEY (owner_email) REFERENCES users(email)
);

CREATE TABLE ratings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  store_id INT,
  rating INT CHECK(rating >= 1 AND rating <= 5),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (store_id) REFERENCES stores(id),
  UNIQUE KEY (user_id, store_id)
);

ALTER TABLE ratings
ADD CONSTRAINT fk_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;


INSERT INTO users (name, email, address, password, role)
VALUES (
  'Admin',
  'admin@gmail.com',
  'HQ Address',
  '123456',
  'admin'
);
