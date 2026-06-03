const createSale = `
  INSERT INTO Sale (customerNumber, paymentMethod, totalAmountPaid)
  VALUES (?, ?, ?)
`;

const createSaleItem = `
  INSERT INTO SaleItem (invoiceNumber, productCode, quantity, unitPrice)
  VALUES (?, ?, ?, ?)
`;

const getAllSales = `
  SELECT s.*, c.firstName, c.lastName
  FROM Sale s
  JOIN Customer c ON s.customerNumber = c.customerNumber
  ORDER BY s.invoiceNumber DESC
`;

const getSaleById = `
  SELECT s.*, c.firstName, c.lastName,
         si.saleItemId, si.productCode, si.quantity,
         si.unitPrice AS itemUnitPrice, si.subtotal,
         p.productName
  FROM Sale s
  JOIN Customer c ON s.customerNumber = c.customerNumber
  JOIN SaleItem si ON s.invoiceNumber = si.invoiceNumber
  JOIN Product p ON si.productCode = p.productCode
  WHERE s.invoiceNumber = ?
`;

const getSaleItems = 'SELECT * FROM SaleItem WHERE invoiceNumber = ?';

const deleteSaleItems = 'DELETE FROM SaleItem WHERE invoiceNumber = ?';

const deleteSale = 'DELETE FROM Sale WHERE invoiceNumber = ?';

const updateSale = 'UPDATE Sale SET customerNumber = ?, paymentMethod = ? WHERE invoiceNumber = ?';

const updateSaleTotal = 'UPDATE Sale SET totalAmountPaid = ? WHERE invoiceNumber = ?';

module.exports = {
  createSale,
  createSaleItem,
  getAllSales,
  getSaleById,
  getSaleItems,
  deleteSaleItems,
  deleteSale,
  updateSale,
  updateSaleTotal
};
