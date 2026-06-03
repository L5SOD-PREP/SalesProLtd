const pool = require('../config/db');
const { createProduct, getAllProducts } = require('../queries/productQueries');

const create = async (req, res) => {
  try {
    const { productName, quantitySold, unitPrice } = req.body;

    const [result] = await pool.query(createProduct, [productName, quantitySold, unitPrice]);

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: {
        productCode: result.insertId,
        productName,
        quantitySold,
        unitPrice
      }
    });
  } catch (error) {
    console.error('Create product error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getAll = async (req, res) => {
  try {
    const [products] = await pool.query(getAllProducts);

    return res.status(200).json({
      success: true,
      message: 'Products retrieved successfully',
      data: products
    });
  } catch (error) {
    console.error('Get products error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = { create, getAll };
