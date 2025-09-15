const express = require('express');
const router = express.Router();
const authController = require('../controller/authController');
const authMiddleware = require('../middleware/auth');
const checkAccess = require('../middleware/checkAccess');
const { onlyAdminOrHR } = require('../middleware/role');
const {
  signupSchema,
  verifyOtpSchema,
  loginSchema,
  listOrganizationsQuerySchema,
  validate
} = require('../middleware/validation');
router.post('/signup', validate(signupSchema), authController.signup);
router.post('/verify-otp', validate(verifyOtpSchema), authController.verifyOtp);
router.post('/login', validate(loginSchema), authController.login);
router.get('/list',authMiddleware,checkAccess,onlyAdminOrHR,validate(listOrganizationsQuerySchema, 'query'),authController.listOrganizations);

module.exports = router;
