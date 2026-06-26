const express = require('express');
const controller = require('../controllers/threshold.controller');
const { validateRequest, schemas } = require('../middleware/validateRequest');

const router = express.Router();

router.get('/:serverId', controller.getThreshold);
router.put('/:serverId', validateRequest(schemas.updateThreshold), controller.upsertThreshold);

module.exports = router;
