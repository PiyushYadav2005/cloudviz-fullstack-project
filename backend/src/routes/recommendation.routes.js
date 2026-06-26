const express = require('express');
const controller = require('../controllers/recommendation.controller');

const router = express.Router();

router.get('/', controller.getRecommendations);
router.patch('/:id', controller.updateRecommendationStatus);

module.exports = router;
