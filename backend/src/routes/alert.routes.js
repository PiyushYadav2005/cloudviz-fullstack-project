const express = require('express');
const controller = require('../controllers/alert.controller');

const router = express.Router();

router.get('/', controller.getAlerts);
router.patch('/:id/resolve', controller.resolveAlertById);

module.exports = router;
