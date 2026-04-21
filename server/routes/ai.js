const express = require('express');
const router = express.Router();
const { chat, getInsights, getWeeklySummary, symptomCheck, getConversations } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/chat', chat);
router.get('/insights', getInsights);
router.get('/weekly-summary', getWeeklySummary);
router.post('/symptom-check', symptomCheck);
router.get('/conversations', getConversations);

module.exports = router;
