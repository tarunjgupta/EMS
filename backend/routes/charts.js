const express = require('express');
const router = express.Router();
const { isAuthenticated } = require('../middleware/auth');
const chartController = require('../controllers/chartController');

router.get('/', isAuthenticated, chartController.getChartData);

module.exports = router;
