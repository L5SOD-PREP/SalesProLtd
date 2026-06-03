const pool = require('../config/db');
const {
  createSale,
  createSaleItem,
  getAllSales,
  getSaleById,
  getSaleItems,
  deleteSaleItems,
  deleteSale,
  updateSale,
  updateSaleTotal
} = require('../queries/saleQueries');
const { getProductByCode, updateProductQuantity } = require('../queries/productQueries');

const create = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { customerNumber, paymentMethod, products } = req.body;

    // Verify customer exists
    const [customers] = await connection.query(
      'SELECT * FROM Customer WHERE customerNumber = ?',
      [customerNumber]
    );
    if (customers.length === 0) {
      connection.release();
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Verify products exist and calculate total
    let totalAmountPaid = 0;
    const productDetails = [];

    for (const item of products) {
      const [existingProducts] = await connection.query(getProductByCode, [item.productCode]);
      if (existingProducts.length === 0) {
        connection.release();
        return res.status(404).json({
          success: false,
          message: `Product with code ${item.productCode} not found`
        });
      }

      const product = existingProducts[0];
      const subtotal = item.quantity * product.unitPrice;
      totalAmountPaid += subtotal;
      productDetails.push({
        productCode: item.productCode,
        quantity: item.quantity,
        unitPrice: product.unitPrice
      });
    }

    // Start transaction
    await connection.beginTransaction();

    // Insert into Sale table
    const [saleResult] = await connection.query(
      createSale,
      [customerNumber, paymentMethod, totalAmountPaid]
    );
    const invoiceNumber = saleResult.insertId;

    // Insert into SaleItem table and update Product.quantitySold
    for (const item of productDetails) {
      await connection.query(createSaleItem, [
        invoiceNumber,
        item.productCode,
        item.quantity,
        item.unitPrice
      ]);

      await connection.query(updateProductQuantity, [
        item.quantity,
        item.productCode
      ]);
    }

    await connection.commit();
    connection.release();

    // Fetch the created sale with details
    const [saleData] = await pool.query(getSaleById, [invoiceNumber]);

    return res.status(201).json({
      success: true,
      message: 'Sale created successfully',
      data: saleData
    });
  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error('Create sale error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getAll = async (req, res) => {
  try {
    const [sales] = await pool.query(getAllSales);

    return res.status(200).json({
      success: true,
      message: 'Sales retrieved successfully',
      data: sales
    });
  } catch (error) {
    console.error('Get sales error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const [sales] = await pool.query(getSaleById, [id]);
    if (sales.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Sale not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Sale retrieved successfully',
      data: sales
    });
  } catch (error) {
    console.error('Get sale by ID error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const update = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { id } = req.params;
    const { customerNumber, paymentMethod, products } = req.body;

    // Verify sale exists
    const [existingSales] = await connection.query(
      'SELECT * FROM Sale WHERE invoiceNumber = ?',
      [id]
    );
    if (existingSales.length === 0) {
      connection.release();
      return res.status(404).json({
        success: false,
        message: 'Sale not found'
      });
    }

    // Verify customer exists
    const [customers] = await connection.query(
      'SELECT * FROM Customer WHERE customerNumber = ?',
      [customerNumber]
    );
    if (customers.length === 0) {
      connection.release();
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Get old sale items to reverse quantity counts
    const [oldItems] = await connection.query(getSaleItems, [id]);
    for (const item of oldItems) {
      await connection.query(
        'UPDATE Product SET quantitySold = quantitySold - ? WHERE productCode = ?',
        [item.quantity, item.productCode]
      );
    }

    // Verify new products exist and calculate total
    let totalAmountPaid = 0;
    const productDetails = [];

    for (const item of products) {
      const [existingProducts] = await connection.query(getProductByCode, [item.productCode]);
      if (existingProducts.length === 0) {
        connection.release();
        return res.status(404).json({
          success: false,
          message: `Product with code ${item.productCode} not found`
        });
      }

      const product = existingProducts[0];
      const subtotal = item.quantity * product.unitPrice;
      totalAmountPaid += subtotal;
      productDetails.push({
        productCode: item.productCode,
        quantity: item.quantity,
        unitPrice: product.unitPrice
      });
    }

    await connection.beginTransaction();

    // Update the sale record
    await connection.query(updateSale, [customerNumber, paymentMethod, id]);
    await connection.query(updateSaleTotal, [totalAmountPaid, id]);

    // Delete old sale items
    await connection.query(deleteSaleItems, [id]);

    // Insert new sale items and update quantities
    for (const item of productDetails) {
      await connection.query(createSaleItem, [
        id,
        item.productCode,
        item.quantity,
        item.unitPrice
      ]);

      await connection.query(updateProductQuantity, [
        item.quantity,
        item.productCode
      ]);
    }

    await connection.commit();
    connection.release();

    const [updatedSale] = await pool.query(getSaleById, [id]);

    return res.status(200).json({
      success: true,
      message: 'Sale updated successfully',
      data: updatedSale
    });
  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error('Update sale error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const remove = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { id } = req.params;

    const [existingSales] = await connection.query(
      'SELECT * FROM Sale WHERE invoiceNumber = ?',
      [id]
    );
    if (existingSales.length === 0) {
      connection.release();
      return res.status(404).json({
        success: false,
        message: 'Sale not found'
      });
    }

    await connection.beginTransaction();

    // Reverse quantity sold for each product
    const [items] = await connection.query(getSaleItems, [id]);
    for (const item of items) {
      await connection.query(
        'UPDATE Product SET quantitySold = quantitySold - ? WHERE productCode = ?',
        [item.quantity, item.productCode]
      );
    }

    // Delete sale items and the sale itself
    // SaleItem is deleted automatically via CASCADE when Sale is deleted
    await connection.query(deleteSale, [id]);

    await connection.commit();
    connection.release();

    return res.status(200).json({
      success: true,
      message: 'Sale deleted successfully',
      data: null
    });
  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error('Delete sale error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = { create, getAll, getById, update, remove };
