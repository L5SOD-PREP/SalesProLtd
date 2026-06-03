const createProduct = `
  INSERT INTO Product (productName, quantitySold, unitPrice)
  VALUES (?, ?, ?)
`;

const getAllProducts = 'SELECT * FROM Product ORDER BY productCode DESC';

const getProductByCode = 'SELECT * FROM Product WHERE productCode = ?';

const updateProductQuantity = 'UPDATE Product SET quantitySold = quantitySold + ? WHERE productCode = ?';

module.exports = {
  createProduct,
  getAllProducts,
  getProductByCode,
  updateProductQuantity
};
