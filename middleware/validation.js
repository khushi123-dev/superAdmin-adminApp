const Joi = require('joi');

const signupSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required()
});

const verifyOtpSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().min(4).max(10).required()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required()
});

const listOrganizationsQuerySchema = Joi.object({
  search: Joi.string().allow('').optional(),
  status: Joi.string().valid('pending', 'approved', 'rejected').optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10)
});

const uploadDocumentSchema = Joi.object({
  doc_type: Joi.string().min(2).max(50).required()
});

const sendRenewalReminderSchema = Joi.object({
  to: Joi.string().email().required(),
  userName: Joi.string().min(2).max(100).required(),
  productName: Joi.string().min(1).max(100).required(),
  renewalDate: Joi.date().iso().required(),
  renewalLink: Joi.string().uri().required()
});

const employeeLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required()
});

const addEmployeeSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().min(7).max(20).required(),
  role: Joi.string().min(2).max(50).required(),
  password: Joi.string().min(8).max(128).required()
});

const assignRoleSchema = Joi.object({
  employeeId: Joi.number().integer().required(),
  role: Joi.string().min(2).max(50).required()
});

const setActiveSchema = Joi.object({
  employeeId: Joi.number().integer().required(),
  is_active: Joi.boolean().required()
});

const employeeClockInSchema = Joi.object({
  employee_id: Joi.number().integer().required(),
  branch_id: Joi.number().integer().required(),
  clock_in_time: Joi.date().iso().required(),
  late_reason: Joi.string().allow('', null)
});

const applyLeaveSchema = Joi.object({
  employee_id: Joi.number().integer().required(),
  branch_id: Joi.number().integer().required(),
  from_date: Joi.date().iso().required(),
  to_date: Joi.date().iso().required(),
  reason: Joi.string().min(2).max(255).required()
});

const organizationProfileSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  address: Joi.string().min(2).max(255).required(),
  city: Joi.string().min(2).max(100).required(),
  state: Joi.string().min(2).max(100).required(),
  country: Joi.string().min(2).max(100).required(),
  zip_code: Joi.string().min(2).max(20).required(),
  phone: Joi.string().min(7).max(20).required(),
  email: Joi.string().email().required()
});

const updateOrganizationProfileSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  address: Joi.string().min(2).max(255).required(),
  city: Joi.string().min(2).max(100).required(),
  state: Joi.string().min(2).max(100).required(),
  country: Joi.string().min(2).max(100).required(),
  zip_code: Joi.string().min(2).max(20).required(),
  phone: Joi.string().min(7).max(20).required(),
  email: Joi.string().email().required()
});

const addBranchSchema = Joi.object({
  office_id: Joi.number().integer().required(),
  name: Joi.string().min(2).max(100).required(),
  address: Joi.string().min(2).max(255).required(),
  city: Joi.string().min(2).max(100).required(),
  state: Joi.string().min(2).max(100).required(),
  country: Joi.string().min(2).max(100).required(),
  zip_code: Joi.string().min(2).max(20).required(),
  phone: Joi.string().min(7).max(20).required(),
  email: Joi.string().email().required(),
  working_hours: Joi.string().min(1).max(100).required(),
  timezone: Joi.string().min(1).max(100).required(),
  is_primary: Joi.boolean().optional()
});

const updateBranchSettingsSchema = Joi.object({
  total_work_time: Joi.string().min(1).max(20).optional(),
  clock_in_time: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/).optional()
});

const approveLeaveSchema = Joi.object({
  approve: Joi.boolean().required()
});
const getAdminPaymentsQuerySchema = Joi.object({
  search: Joi.string().allow('').optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10)
});

const paymentIdParamSchema = Joi.object({
  payment_id: Joi.number().integer().required()
});

const subscribeSchema = Joi.object({
  plan_id: Joi.number().integer().required(),
  customer_email: Joi.string().email().required(),
  token: Joi.string().required()
});

const listSubscriptionsQuerySchema = Joi.object({
  search: Joi.string().allow('').optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  is_active: Joi.string().valid('true', 'false').optional(),
  is_trial: Joi.string().valid('true', 'false').optional()
});
const validate = (schema, property = 'body') => (req, res, next) => {
  const { error } = schema.validate(req[property]);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  next();
};

module.exports = {
  signupSchema,
  verifyOtpSchema,
  loginSchema,
  listOrganizationsQuerySchema,
  uploadDocumentSchema, 
  sendRenewalReminderSchema,
  employeeLoginSchema,
  addEmployeeSchema,
  assignRoleSchema,
  setActiveSchema,
  employeeClockInSchema,
  applyLeaveSchema,
  organizationProfileSchema,
  updateOrganizationProfileSchema,
  addBranchSchema,
  updateBranchSettingsSchema,
  approveLeaveSchema,
  getAdminPaymentsQuerySchema,
  paymentIdParamSchema,
  subscribeSchema,
  listSubscriptionsQuerySchema,
  validate
};
