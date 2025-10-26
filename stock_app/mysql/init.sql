DROP DATABASE IF EXISTS stock;
CREATE DATABASE stock;
USE stock;
-- Drop tables if they exist
DROP TABLE IF EXISTS user_portfolio;
DROP TABLE IF EXISTS stock_orders;
-- No need for stocks table anymore
-- Table `stocks` removed
-- Create orders table using symbol instead of stock_id
CREATE TABLE stock_orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    symbol VARCHAR(10) NOT NULL,
    -- e.g., 'AAPL'
    quantity INT NOT NULL,
    buy_price DOUBLE,
    order_type VARCHAR(10),
    -- BUY or SELL
    status_code INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- Create portfolio table using symbol instead of stock_id
CREATE TABLE user_portfolio (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    symbol VARCHAR(10) NOT NULL,
    -- e.g., 'AAPL'
    quantity INT NOT NULL,
    avg_buy_price DOUBLE
);
-- Create wishlist table
CREATE TABLE wishlist (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    symbol VARCHAR(10) NOT NULL,
    company_name VARCHAR(255),
    added_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_user_symbol (user_id, symbol)
);

-- Create wallet table
CREATE TABLE wallet (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) UNIQUE NOT NULL,
    balance DECIMAL(15,2) DEFAULT 0.00,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create wallet_transaction table
CREATE TABLE wallet_transaction (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    wallet_id BIGINT NOT NULL,
    transaction_type ENUM('DEPOSIT', 'WITHDRAWAL', 'STOCK_PURCHASE', 'STOCK_SALE') NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    description VARCHAR(500),
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wallet_id) REFERENCES wallet(id)
);

-- Initial SELECT statements for debugging
SELECT *
FROM stock_orders;
SELECT *
FROM user_portfolio;
SELECT *
FROM wishlist;
SELECT *
FROM wallet;
SELECT *
FROM wallet_transaction;