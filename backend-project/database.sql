-- ============================================================
-- Sales Record Management System (SRMS) - Database Schema
-- Database: SRMS
-- Description: Creates all tables with primary/foreign keys
--              and inserts a default admin user.
-- Default admin credentials: username = admin, password = admin123
-- ============================================================

CREATE DATABASE IF NOT EXISTS SRMS;
USE SRMS;

-- ============================================================
-- Table: Users
-- Stores system user accounts for authentication.
-- ============================================================
CREATE TABLE IF NOT EXISTS Users (
    userId INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Table: Customer
-- Stores customer information for the company's clients.
-- ============================================================
CREATE TABLE IF NOT EXISTS Customer (
    customerNumber INT AUTO_INCREMENT PRIMARY KEY,
    firstName VARCHAR(50) NOT NULL,
    lastName VARCHAR(50) NOT NULL,
    telephone VARCHAR(20) NOT NULL,
    address VARCHAR(255) NOT NULL
);

-- ============================================================
-- Table: Product
-- Stores electronic equipment products available for sale.
-- quantitySold tracks total units sold (not current stock).
-- ============================================================
CREATE TABLE IF NOT EXISTS Product (
    productCode INT AUTO_INCREMENT PRIMARY KEY,
    productName VARCHAR(100) NOT NULL,
    quantitySold INT DEFAULT 0,
    unitPrice DECIMAL(10, 2) NOT NULL CHECK (unitPrice > 0)
);

-- ============================================================
-- Table: Sale
-- Records each sales transaction.
-- Uses ON DELETE CASCADE so deleting a sale removes its items.
-- ============================================================
CREATE TABLE IF NOT EXISTS Sale (
    invoiceNumber INT AUTO_INCREMENT PRIMARY KEY,
    customerNumber INT NOT NULL,
    salesDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    paymentMethod VARCHAR(50) NOT NULL,
    totalAmountPaid DECIMAL(10, 2) DEFAULT 0.00,
    FOREIGN KEY (customerNumber) REFERENCES Customer(customerNumber)
        ON DELETE CASCADE
);

-- ============================================================
-- Table: SaleItem
-- Junction table linking Sale and Product (M:M relationship).
-- subtotal is calculated as quantity * unitPrice.
-- ============================================================
CREATE TABLE IF NOT EXISTS SaleItem (
    saleItemId INT AUTO_INCREMENT PRIMARY KEY,
    invoiceNumber INT NOT NULL,
    productCode INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    unitPrice DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) GENERATED ALWAYS AS (quantity * unitPrice) STORED,
    FOREIGN KEY (invoiceNumber) REFERENCES Sale(invoiceNumber)
        ON DELETE CASCADE,
    FOREIGN KEY (productCode) REFERENCES Product(productCode)
        ON DELETE CASCADE
);

-- ============================================================
-- Insert default admin user
-- Username: admin
-- Password: admin123 (bcrypt hashed)
-- ============================================================
INSERT INTO Users (username, password)
VALUES ('admin', '$2a$10$XX.6/2lualLHnzu.ycsLqO.SG9.VanA8Q8DGt50tCGJxdCIf4DbYG');
