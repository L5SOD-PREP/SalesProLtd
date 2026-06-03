const express = require('express');
const router = express.Router();
const { getDailyReport, getWeeklyReport, getMonthlyReport } = require('../controllers/reportController');
const authenticate = require('../middleware/authMiddleware');

router.get('/daily', authenticate, getDailyReport);
router.get('/weekly', authenticate, getWeeklyReport);
router.get('/monthly', authenticate, getMonthlyReport);

module.exports = router;
