const createCustomer = `
  INSERT INTO Customer (firstName, lastName, telephone, address)
  VALUES (?, ?, ?, ?)
`;

const getAllCustomers = 'SELECT * FROM Customer ORDER BY customerNumber DESC';

module.exports = {
  createCustomer,
  getAllCustomers
};
