-- TechX ProjectHub Demonstration SQL Schema
-- Replace via Admin > Projects > Files with full project SQL dump.
CREATE TABLE IF NOT EXISTS demo_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(120) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
