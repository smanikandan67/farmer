CREATE DATABASE IF NOT EXISTS farmer_db;
USE farmer_db;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    phone VARCHAR(15) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    district VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS mandis (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    district VARCHAR(100),
    state VARCHAR(100),
    latitude DOUBLE,
    longitude DOUBLE
);

CREATE TABLE IF NOT EXISTS crop_prices (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    crop_name VARCHAR(100),
    variety VARCHAR(100),
    min_price DOUBLE,
    max_price DOUBLE,
    modal_price DOUBLE,
    price_date DATE,
    mandi_id BIGINT,
    FOREIGN KEY (mandi_id) REFERENCES mandis(id)
);

-- Sample data
INSERT INTO mandis (name, district, state, latitude, longitude) VALUES
('Azadpur Mandi', 'Delhi', 'Delhi', 28.7041, 77.1025),
('Vashi APMC', 'Navi Mumbai', 'Maharashtra', 19.0760, 72.8777),
('Koyambedu Market', 'Chennai', 'Tamil Nadu', 13.0827, 80.2707);

INSERT INTO crop_prices (crop_name, variety, min_price, max_price, modal_price, price_date, mandi_id) VALUES
('Tomato', 'Local', 800, 1200, 1000, CURDATE(), 1),
('Onion', 'Red', 600, 900, 750, CURDATE(), 1),
('Potato', 'Jyoti', 400, 700, 550, CURDATE(), 2),
('Rice', 'Basmati', 2500, 3500, 3000, CURDATE(), 3),
('Wheat', 'Sharbati', 1800, 2200, 2000, CURDATE(), 2);
