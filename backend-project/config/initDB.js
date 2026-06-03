const mysql = require('mysql2/promise');
require('dotenv').config();

const initDB = async () => {
  try {
    // Connect without specifying a database to create it if missing
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3307,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true,
    });

    console.log('Connected to MySQL server.');

    // Create database if it doesn't exist
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'SRMS'}\``);
    await connection.query(`USE \`${process.env.DB_NAME || 'SRMS'}\``);

    // Create tables (idempotent - uses IF NOT EXISTS)
    await connection.query(`
      CREATE TABLE IF NOT EXISTS Users (
        userId INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS Customer (
        customerNumber INT AUTO_INCREMENT PRIMARY KEY,
        firstName VARCHAR(50) NOT NULL,
        lastName VARCHAR(50) NOT NULL,
        telephone VARCHAR(20) NOT NULL,
        address VARCHAR(255) NOT NULL
      );

      CREATE TABLE IF NOT EXISTS Product (
        productCode INT AUTO_INCREMENT PRIMARY KEY,
        productName VARCHAR(100) NOT NULL,
        quantitySold INT DEFAULT 0,
        unitPrice DECIMAL(10, 2) NOT NULL CHECK (unitPrice > 0)
      );

      CREATE TABLE IF NOT EXISTS Sale (
        invoiceNumber INT AUTO_INCREMENT PRIMARY KEY,
        customerNumber INT NOT NULL,
        salesDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        paymentMethod VARCHAR(50) NOT NULL,
        totalAmountPaid DECIMAL(10, 2) DEFAULT 0.00,
        FOREIGN KEY (customerNumber) REFERENCES Customer(customerNumber)
          ON DELETE CASCADE
      );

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
    `);

    // Insert default admin if not already present
    const adminHash = '$2a$10$XX.6/2lualLHnzu.ycsLqO.SG9.VanA8Q8DGt50tCGJxdCIf4DbYG';
    await connection.query(
      `INSERT IGNORE INTO Users (username, password) VALUES ('admin', ?)`,
      [adminHash]
    );

    console.log('Database initialized successfully.');
    await connection.end();
  } catch (error) {
    console.error('Database initialization failed:');
    console.error('  Message:', error.message);
    console.error('  Code:', error.code);
    console.error('  Errno:', error.errno);
    console.error('  SQL State:', error.sqlState);
    console.error('  SQL Message:', error.sqlMessage);
    console.log('Make sure MySQL is running and credentials in .env are correct.');
    process.exit(1);
  }
};

module.exports = initDB;
