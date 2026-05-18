const express = require('express');
const { getAIRecommendations } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/recommend', getAIRecommendations);

module.exports = router;
