CREATE DATABASE IF NOT EXISTS knkn CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE knkn;

CREATE TABLE IF NOT EXISTS artifacts (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  description_en TEXT,
  cultural_info TEXT,
  cultural_info_en TEXT,
  image_url VARCHAR(512),
  location VARCHAR(255),
  total_supply INT NOT NULL DEFAULT 1,
  remaining_stock INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ownerships (
  id INT AUTO_INCREMENT PRIMARY KEY,
  artifact_id VARCHAR(64) NOT NULL,
  user_id INT NOT NULL,
  user_name VARCHAR(255),
  user_phone VARCHAR(50),
  user_email VARCHAR(255),
  nft_hash VARCHAR(255),
  nft_token_id VARCHAR(255) UNIQUE,
  story TEXT,
  owned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_artifact_ownership (artifact_id, user_id),
  FOREIGN KEY (artifact_id) REFERENCES artifacts(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS memories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  artifact_id VARCHAR(64) NOT NULL,
  ownership_id INT,
  file_url VARCHAR(512) NOT NULL,
  file_type ENUM('image', 'video') DEFAULT 'image',
  caption TEXT,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (artifact_id) REFERENCES artifacts(id),
  FOREIGN KEY (ownership_id) REFERENCES ownerships(id)
);

CREATE TABLE IF NOT EXISTS forum_posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  artifact_id VARCHAR(64) NOT NULL,
  user_id INT NOT NULL,
  ownership_id INT NULL,
  user_name VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (artifact_id) REFERENCES artifacts(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (ownership_id) REFERENCES ownerships(id)
);
