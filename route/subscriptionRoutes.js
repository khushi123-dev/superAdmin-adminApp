const express = require('express');
const router = express.Router();
const subscriptionController = require('../controller/subscriptionController');
const authMiddleware = require('../middleware/auth');
const checkAccess = require('../middleware/checkAccess');
const { validate, subscribeSchema, listSubscriptionsQuerySchema } = require('../middleware/validation');

router.post('/subscribe', authMiddleware, checkAccess, validate(subscribeSchema), subscriptionController.subscribe);
router.get('/', authMiddleware, checkAccess, validate(listSubscriptionsQuerySchema, 'query'), subscriptionController.listSubscriptions);

module.exports = router;
