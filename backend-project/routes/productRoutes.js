const express = require('express');
const router = express.Router();
const { create, getAll } = require('../controllers/productController');
const authenticate = require('../middleware/authMiddleware');
const { validateProduct } = require('../middleware/validationMiddleware');

router.post('/', authenticate, validateProduct, create);
router.get('/', authenticate, getAll);

module.exports = router;
