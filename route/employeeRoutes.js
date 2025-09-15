const express = require('express');
const router = express.Router();
const employeeController = require('../controller/employeeController');
const authMiddleware = require('../middleware/auth');
const checkAccess = require('../middleware/checkAccess');
const { onlyAdminOrHR, roleManageCheck, addEmployeeRoleCheck } = require('../middleware/role');
const {
  validate,
  addEmployeeSchema,
  employeeLoginSchema,
  assignRoleSchema,
  setActiveSchema,
  employeeClockInSchema,
  applyLeaveSchema
} = require('../middleware/validation');

router.post('/login', validate(employeeLoginSchema), employeeController.employeeLogin);
router.post('/', authMiddleware, checkAccess,  addEmployeeRoleCheck, validate(addEmployeeSchema), employeeController.addEmployee);
router.put('/role', authMiddleware, checkAccess, roleManageCheck, validate(assignRoleSchema), employeeController.assignRole);
router.get('/', authMiddleware, checkAccess, onlyAdminOrHR, employeeController.listEmployees);
router.put('/status', authMiddleware, checkAccess, onlyAdminOrHR, validate(setActiveSchema), employeeController.setActive);
router.get('/:employee_id', authMiddleware, checkAccess, onlyAdminOrHR, employeeController.singleEmployee);
router.post('/clock-in', authMiddleware, validate(employeeClockInSchema), employeeController.employeeClockIn);
router.post('/apply', authMiddleware, validate(applyLeaveSchema), employeeController.applyLeave);
router.get('/leaves', authMiddleware, checkAccess, employeeController.listLeaves);

module.exports = router;