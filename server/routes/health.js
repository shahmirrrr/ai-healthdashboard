const express = require('express');
const router = express.Router();
const { createLog, getLogs, getDashboardStats, getAnalytics, deleteLog } = require('../controllers/healthController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/log', createLog);
router.get('/logs', getLogs);
router.get('/dashboard', getDashboardStats);
router.get('/analytics', getAnalytics);
router.delete('/log/:id', deleteLog);

module.exports = router;
