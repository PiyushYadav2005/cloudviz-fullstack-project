const express = require('express');
const controller = require('../controllers/server.controller');
const { validateRequest, schemas } = require('../middleware/validateRequest');

const router = express.Router();

router.get('/overview', controller.getOverview);
router.get('/', controller.listServers);
router.post('/', validateRequest(schemas.createServer), controller.createServer);
router.get('/:id', controller.getServer);
router.delete('/:id', controller.deleteServer);

module.exports = router;
