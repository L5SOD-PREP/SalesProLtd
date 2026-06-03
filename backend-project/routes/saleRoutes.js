const express = require('express');
const router = express.Router();
const { create, getAll, getById, update, remove } = require('../controllers/saleController');
const authenticate = require('../middleware/authMiddleware');
const { validateSale } = require('../middleware/validationMiddleware');

router.post('/', authenticate, validateSale, create);
router.get('/', authenticate, getAll);
router.get('/:id', authenticate, getById);
router.put('/:id', authenticate, validateSale, update);
router.delete('/:id', authenticate, remove);

module.exports = router;
