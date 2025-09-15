const express = require('express');
const router = express.Router();
const paymentController = require('../controller/paymentController');
const authMiddleware = require('../middleware/auth');
const checkAccess = require('../middleware/checkAccess');
const { onlyAdminOrHR } = require('../middleware/role');
const { validate, getAdminPaymentsQuerySchema, paymentIdParamSchema } = require('../middleware/validation');

router.get('/admin/payments', authMiddleware, checkAccess, onlyAdminOrHR, validate(getAdminPaymentsQuerySchema, 'query'), paymentController.getAdminPayments);
router.get('/admin/:payment_id', authMiddleware, checkAccess, onlyAdminOrHR, validate(paymentIdParamSchema, 'params'), paymentController.getSinglePayments);

module.exports = router;
