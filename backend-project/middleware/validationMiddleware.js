const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array().map(e => e.msg).join(', ')
    });
  }
  next();
};

const validateCustomer = [
  body('firstName').notEmpty().withMessage('firstName is required'),
  body('lastName').notEmpty().withMessage('lastName is required'),
  body('telephone').notEmpty().withMessage('telephone is required'),
  body('address').notEmpty().withMessage('address is required'),
  handleValidationErrors
];

const validateProduct = [
  body('productName').notEmpty().withMessage('productName is required'),
  body('quantitySold').isInt({ min: 0 }).withMessage('quantitySold must be >= 0'),
  body('unitPrice').isFloat({ gt: 0 }).withMessage('unitPrice must be > 0'),
  handleValidationErrors
];

const validateSale = [
  body('customerNumber').notEmpty().withMessage('customerNumber is required'),
  body('paymentMethod').notEmpty().withMessage('paymentMethod is required'),
  body('products').isArray({ min: 1 }).withMessage('At least one product is required'),
  body('products.*.productCode').notEmpty().withMessage('productCode is required for each product'),
  body('products.*.quantity').isInt({ gt: 0 }).withMessage('quantity must be > 0 for each product'),
  handleValidationErrors
];

const validateUser = [
  body('username').notEmpty().withMessage('username is required'),
  body('password').isLength({ min: 6 }).withMessage('password must be at least 6 characters'),
  handleValidationErrors
];

module.exports = {
  validateCustomer,
  validateProduct,
  validateSale,
  validateUser
};
