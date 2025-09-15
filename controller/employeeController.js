const { Employee, Organization, Trial, Subscription, EmployeeLogin, Branch, Leave } = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { getIo } = require('../socket');
const {
  employeeLoginSchema,
  addEmployeeSchema,
  assignRoleSchema,
  setActiveSchema,
  employeeClockInSchema,
  applyLeaveSchema
} = require('../middleware/validation');

exports.employeeLogin = async (req, res) => {
  const { error } = employeeLoginSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const { email, password } = req.body;
    const employee = await Employee.findOne({ where: { email } });
    if (!employee) return res.status(404).json({ error: 'Employee not found' });
    if (employee.is_active === false) return res.status(403).json({ error: 'Employee is inactive' });
    if (!employee.password) return res.status(400).json({ error: 'Employee password not set.' });
    const organization = await Organization.findOne({ where: { organization_id: employee.organization_id } });
    if (!organization) return res.status(404).json({ error: 'Organization not found' });
    const now = new Date();
    const activeTrial = await Trial.findOne({
      where: {
        organization_id: organization.organization_id,
        status: 'Active',
        end_date: { [Op.gt]: now }
      }
    });
    const activeSubscription = await Subscription.findOne({
      where: {
        organization_id: organization.organization_id,
        is_active: true,
        end_date: { [Op.gt]: now }
      }
    });
    if (!activeTrial && !activeSubscription) {
      return res.status(403).json({
        error: "Your organization's trial has expired and no active subscription found."
      });
    }
    const valid = await bcrypt.compare(password, employee.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    await EmployeeLogin.create({ employee_id: employee.employee_id });
    const token = jwt.sign(
      { employee_id: employee.employee_id, organization_id: employee.organization_id, role: employee.role },
      process.env.JWT_TOKEN,
      { expiresIn: '1d' }
    );

    res.json({ message: 'Login successful', token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.addEmployee = async (req, res) => {
  const { error } = addEmployeeSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const { name, email, phone, role, password } = req.body;
    const organization_id = req.user.organization_id;

    const exists = await Employee.findOne({ where: { email } });
    if (exists) return res.status(400).json({ error: 'Employee email already exists.' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const employee = await Employee.create({ name, email, phone, role, organization_id, password: hashedPassword });
    getIo().emit('employee:added', { employee });
    res.status(201).json(employee);
  } catch (error) {
    return res.status(400).send(error.message);
  }
};

exports.assignRole = async (req, res) => {
  const { error } = assignRoleSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  const { employeeId, role } = req.body;
  await Employee.update({ role }, { where: { employee_id: employeeId } });
  res.json({ message: 'Role updated' });
};

exports.listEmployees = async (req, res) => {
  try {
    const { role, search = '', page = 1, limit = 10 } = req.query;
    const where = { organization_id: req.user.organization_id };
    if (req.user.role === 'Employee') {
      where.employee_id = req.user.employee_id;
    } else {
      if (role) where.role = role;
      if (search) {
        where[Op.or] = [
          { name: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } }
        ];
      }
    }
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Employee.findAndCountAll({
      where,
      offset,
      limit: parseInt(limit),
      order: [['employee_id', 'DESC']]
    });
    res.json({
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      data: rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.singleEmployee = async (req, res) => {
  try {
    const organization_id = req.user.organization_id;
    const employee_id = req.params.employee_id;
    const employee = await Employee.findOne({
      where: { employee_id, organization_id },
      include: [
        {
          model: EmployeeLogin,
          attributes: ['id', 'login_time'],
          order: [['login_time', 'DESC']]
        }
      ]
    });
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found.' });
    }
    const loginCount = employee.EmployeeLogins ? employee.EmployeeLogins.length : 0;
    res.json({
      ...employee.toJSON(),
      login_count: loginCount,
      logs: employee.EmployeeLogins || []
    });
  } catch (err) {
    console.log("Error on get employee with logs API:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.setActive = async (req, res) => {
  const { error } = setActiveSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const { employeeId, is_active } = req.body;
    const organization_id = req.user.organization_id;
    const employee = await Employee.findOne({ where: { employee_id: employeeId } });
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found.' });
    }

    if (employee.organization_id !== organization_id) {
      return res.status(403).json({ error: 'You can only change status for employees in your organization.' });
    }

    await Employee.update({ is_active }, { where: { employee_id: employeeId } });
    res.json({ message: 'Employee status updated' });

  } catch (error) {
    return res.status(400).send(error.message);
  }
};

exports.employeeClockIn = async (req, res) => {
  const { error } = employeeClockInSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const { employee_id, branch_id, clock_in_time, late_reason } = req.body;
    const branch = await Branch.findByPk(branch_id);
    if (!branch) return res.status(404).json({ error: 'Branch not found' });
    const [maxH, maxM, maxS] = branch.clock_in_time.split(':').map(Number);
    const maxClockIn = new Date(clock_in_time);
    maxClockIn.setHours(maxH, maxM, maxS || 0, 0);
    const actualClockIn = new Date(clock_in_time);
    let isLate = false;
    let lateReasonToSave = null;
    if (actualClockIn > maxClockIn) {
      isLate = true;
      if (!late_reason) {
        return res.status(400).json({ error: 'Late clock-in detected. Please provide a reason.' });
      }
      lateReasonToSave = late_reason;
    }
    await Employee.update(
      {
        last_clock_in: actualClockIn,
        last_late_reason: lateReasonToSave
      },
      { where: { employee_id } }
    );
    getIo().emit('employee:clockedIn', {
      employee_id,
      branch_id,
      clock_in_time: actualClockIn,
      isLate,
      late_reason: lateReasonToSave
    });
    res.json({ message: 'Clock-in recorded', isLate, last_clock_in: actualClockIn, last_late_reason: lateReasonToSave });
  } catch (error) {
    console.error('Error during clock-in:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.applyLeave = async (req, res) => {
  const { error } = applyLeaveSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const { employee_id, branch_id, from_date, to_date, reason } = req.body;
    const leaveRequest = await Leave.create({
      employee_id,
      branch_id,
      from_date,
      to_date,
      reason,
      status: 'Pending',
      paid_status: null
    });
    getIo().emit('leave:applied', { employee_id, branch_id, from_date, to_date, reason, leaveRequest });
    res.json({ message: 'Leave request submitted', leaveRequest });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.listLeaves = async (req, res) => {
  try {
    const {
      search = '',
      page = 1,
      limit = 10,
      status,
      paid_status,
      branch_id
    } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = {};
    if (req.user.role === 'Employee') {
      where.employee_id = req.user.employee_id;
    } else if (req.user.organization_id) {
      const employees = await Employee.findAll({
        where: { organization_id: req.user.organization_id },
        attributes: ['employee_id']
      });
      where.employee_id = employees.map(e => e.employee_id);
    }
    if (status) where.status = status;
    if (paid_status) where.paid_status = paid_status;
    if (branch_id) where.branch_id = branch_id;
    if (search) {
      where[Op.or] = [
        { reason: { [Op.like]: `%${search}%` } },
        { status: { [Op.like]: `%${search}%` } },
        { paid_status: { [Op.like]: `%${search}%` } }
      ];
    }
    const { count, rows } = await Leave.findAndCountAll({
      where,
      offset,
      limit: parseInt(limit),
      order: [['from_date', 'DESC']]
    });
    res.json({
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      data: rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
