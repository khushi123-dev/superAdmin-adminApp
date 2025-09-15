const express = require('express');
const router = express.Router();
const orgController = require('../controller/organizationController');
const authMiddleware = require('../middleware/auth');
const checkAccess = require('../middleware/checkAccess');
const { onlyAdminOrHR } = require('../middleware/role');
const {
  validate,
  organizationProfileSchema,
  updateOrganizationProfileSchema,
  addBranchSchema,
  updateBranchSettingsSchema,
  approveLeaveSchema
} = require('../middleware/validation');

router.get('/trial-status', authMiddleware, orgController.getTrialStatus);
router.get('/plans', orgController.getPlans);
router.post('/create', authMiddleware, checkAccess, onlyAdminOrHR, validate(organizationProfileSchema), orgController.createOrganizationProfile);
router.put('/:office_id', authMiddleware, onlyAdminOrHR, validate(updateOrganizationProfileSchema), orgController.updateOrganizationProfile);
router.post('/branches', authMiddleware, onlyAdminOrHR, validate(addBranchSchema), orgController.addBranch);
router.get('/branches', authMiddleware, orgController.getBranches);
router.patch('/branches/:branch_id/primary', authMiddleware, onlyAdminOrHR, orgController.markPrimary); 
router.put('/branches/:branch_id/settings', authMiddleware, onlyAdminOrHR, validate(updateBranchSettingsSchema), orgController.updateBranchSettings);
router.put('/:request_id/approve', authMiddleware, onlyAdminOrHR, validate(approveLeaveSchema), orgController.approveLeave);

module.exports = router;
