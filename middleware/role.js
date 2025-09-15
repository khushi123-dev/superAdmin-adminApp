const ROLES = require('../utils/role');
const { Employee } = require('../models');

exports.onlyAdminOrHR = (req, res, next) => {
  if (![ROLES.ADMIN, ROLES.HR].includes(req.user.role)) {
    return res.status(403).json({ error: 'Only Admin and HR can perform this action.' });
  }
  next();
};

exports.roleManageCheck = async (req, res, next) => {
  const { employeeId, role: targetRole } = req.body; 
  const { role: userRole } = req.user; 

  const employee = await Employee.findOne({ where: { employee_id: employeeId } });
  if (!employee) {
    return res.status(404).json({ error: 'Employee not found.' });
  }
  if (userRole === ROLES.HR) {
    if (employee.role === ROLES.ADMIN) {
      return res.status(403).json({ error: 'HR cannot change Admin\'s role.' });
    }
    return next();
  }
  if (userRole === ROLES.ADMIN) {
    return next();
  }
  return res.status(403).json({ error: 'Only HR and Admin can manage roles.' });
};

exports.addEmployeeRoleCheck = (req, res, next) => {
  const { role: newEmployeeRole } = req.body;
  const { role: userRole } = req.user;

  if (userRole === ROLES.HR && [ROLES.ADMIN, ROLES.HR].includes(newEmployeeRole)) {
    return res.status(403).json({ error: 'HR cannot add Admin or HR employees.' });
  }
  next();
};
