const pool = require('../config/db');
const { createCustomer, getAllCustomers } = require('../queries/customerQueries');

const create = async (req, res) => {
  try {
    const { firstName, lastName, telephone, address } = req.body;

    const [result] = await pool.query(createCustomer, [firstName, lastName, telephone, address]);

    return res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: {
        customerNumber: result.insertId,
        firstName,
        lastName,
        telephone,
        address
      }
    });
  } catch (error) {
    console.error('Create customer error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getAll = async (req, res) => {
  try {
    const [customers] = await pool.query(getAllCustomers);

    return res.status(200).json({
      success: true,
      message: 'Customers retrieved successfully',
      data: customers
    });
  } catch (error) {
    console.error('Get customers error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = { create, getAll };
