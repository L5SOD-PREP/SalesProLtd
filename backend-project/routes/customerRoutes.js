const express = require('express');
const router = express.Router();
const { create, getAll } = require('../controllers/customerController');
const authenticate = require('../middleware/authMiddleware');
const { validateCustomer } = require('../middleware/validationMiddleware');

router.post('/', authenticate, validateCustomer, create);
router.get('/', authenticate, getAll);

module.exports = router;
