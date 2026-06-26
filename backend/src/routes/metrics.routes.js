const express = require('express');
const controller = require('../controllers/metrics.controller');

const router = express.Router();

router.post('/refresh', controller.refreshAll);
router.post('/:serverId/refresh', controller.refreshServer);
router.get('/:serverId/latest', controller.getLatest);
router.get('/:serverId/history', controller.getHistory);

module.exports = router;
