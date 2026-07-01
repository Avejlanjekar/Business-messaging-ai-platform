const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

// Routes
router.get('/stats', dashboardController.getDashboardStats);
router.get('/activity', dashboardController.getRealTimeActivity);

module.exports = router;