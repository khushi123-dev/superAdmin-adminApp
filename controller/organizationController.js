const { Trial, SubscriptionPlan, Branch, organizationProfile, Leave } = require('../models');
const { Op } = require('sequelize');
const { getIo } = require('../socket');
const {
  organizationProfileSchema,
  updateOrganizationProfileSchema,
  addBranchSchema,
  updateBranchSettingsSchema,
  approveLeaveSchema
} = require('../middleware/validation');

exports.getTrialStatus = async (req, res) => {
  try {
    const organizationId = req.user.organization_id;
    const trial = await Trial.findOne({ where: { organization_id: organizationId, status: 'Active' } });
    if (!trial) return res.json({ trialActive: false });
    const now = new Date();
    const daysLeft = Math.max(0, Math.ceil((trial.end_date - now) / (1000 * 60 * 60 * 24)));
    res.json({
      trialActive: daysLeft > 0,
      daysLeft,
      message: daysLeft > 0 ? `Trial ends in ${daysLeft} day(s)` : 'Trial expired, please select a plan'
    });
  } catch (error) {
    console.error('Error fetching trial status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getPlans = async (req, res) => {
  try {
    const plans = await SubscriptionPlan.findAll();
    res.json(plans);
  } catch (error) {
    console.error('Error fetching plans:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.createOrganizationProfile = async (req, res) => {
  const { error } = organizationProfileSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const organization_id = req.user.organization_id;
    const { name, address, city, state, country, zip_code, phone, email } = req.body;
    const existing = await organizationProfile.findOne({ where: { organization_id } });
    if (existing) {
      return res.status(400).json({ error: 'Profile already exists for this organization.' });
    }

    const profile = await organizationProfile.create({
      organization_id,
      name,
      address,
      city,
      state,
      country,
      zip_code,
      phone,
      email
    });

    res.status(201).json({ message: 'Organization profile created successfully', profile });
  } catch (error) {
    console.error('Error creating organization profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.updateOrganizationProfile = async (req, res) => {
  const { error } = updateOrganizationProfileSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const organization_id = req.user.organization_id;
    const office_id = req.params.office_id;
    const { name, address, city, state, country, zip_code, phone, email } = req.body;
    const profile = await organizationProfile.findOne({ where: { office_id, organization_id } });
    if (!profile) {
      return res.status(404).json({ error: 'Organization profile not found.' });
    }

    await profile.update({ name, address, city, state, country, zip_code, phone, email });

    res.json({ message: 'Organization profile updated successfully', profile });
  } catch (error) {
    console.error('Error updating organization profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
exports.addBranch = async (req, res) => {
  const { error } = addBranchSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const {
      office_id,
      name,
      address,
      city,
      state,
      country,
      zip_code,
      phone,
      email,
      working_hours,
      timezone,
      is_primary = false
    } = req.body;

    const office = await organizationProfile.findOne({
      where: { office_id, organization_id: req.user.organization_id }
    });
    if (!office) {
      return res.status(404).json({ error: 'Office not found for this organization.' });
    }
    if (is_primary) {
      await Branch.update(
        { is_primary: false },
        { where: { office_id } }
      );
    }
    const branch = await Branch.create({
      office_id,
      name,
      address,
      city,
      state,
      country,
      zip_code,
      phone,
      email,
      working_hours,
      timezone,
      is_primary
    });

    res.status(201).json({ message: 'Branch created successfully', branch });
  } catch (error) {
    console.error('Error creating branch:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getBranches = async (req, res) => {
  try {
    const organization_id = req.user.organization_id;
    const { search = '', page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = { organization_id };
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { city: { [Op.like]: `%${search}%` } },
        { state: { [Op.like]: `%${search}%` } }
      ];
    }
    const { count, rows } = await Branch.findAndCountAll({
      where,
      offset,
      limit: parseInt(limit),
      order: [['branch_id', 'DESC']]
    });
    res.json({
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      data: rows
    });
  } catch (error) {
    console.error('Error fetching branches:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.markPrimary = async (req, res) => {
  try {
    const { branch_id } = req.params;
    const branch = await Branch.findByPk(branch_id, {
      include: [{ model: organizationProfile }]
    });
    if (!branch) {
      return res.status(404).json({ error: 'Branch not found' });
    }
    if (branch.organizationProfile.organization_id !== req.user.organization_id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    await Branch.update(
      { is_primary: false },
      { where: { office_id: branch.office_id } }
    );
    await branch.update({ is_primary: true });

    res.json({ message: 'Branch marked as primary', branch });
  } catch (error) {
    console.error('Error marking branch as primary:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.updateBranchSettings = async (req, res) => {
  const { error } = updateBranchSettingsSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const { branch_id } = req.params;
    const { total_work_time, clock_in_time } = req.body;
    const branch = await Branch.findByPk(branch_id);
    if (!branch) return res.status(404).json({ error: 'Branch not found' });
    if (total_work_time !== undefined) branch.total_work_time = total_work_time;
    if (clock_in_time !== undefined) branch.clock_in_time = clock_in_time;
    await branch.save();
    res.json({ message: 'Branch settings updated', branch });
  } catch (error) {
    console.error('Error updating branch settings:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
exports.approveLeave = async (req, res) => {
  const { error } = approveLeaveSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const { request_id } = req.params;
    const { approve } = req.body;

    const leaveRequest = await Leave.findByPk(request_id);
    if (!leaveRequest) return res.status(404).json({ error: 'Leave request not found' });

    if (!approve) {
      await leaveRequest.update({ status: 'Rejected', paid_status: null });
      return res.json({ message: 'Leave rejected', leaveRequest });
    }

    const branch = await Branch.findByPk(leaveRequest.branch_id);
    if (!branch) return res.status(404).json({ error: 'Branch not found' });

    const leaveDate = new Date(leaveRequest.from_date);
    const startOfMonth = new Date(leaveDate.getFullYear(), leaveDate.getMonth(), 1);
    const endOfMonth = new Date(leaveDate.getFullYear(), leaveDate.getMonth() + 1, 0);

    const paidLeavesCount = await Leave.count({
      where: {
        employee_id: leaveRequest.employee_id,
        branch_id: leaveRequest.branch_id,
        status: 'Approved',
        paid_status: 'Paid',
        from_date: { [Op.between]: [startOfMonth, endOfMonth] }
      }
    });

    let paid_status = 'Paid';
    if (paidLeavesCount >= branch.monthly_paid_leaves) {
      paid_status = 'Unpaid';
    }

    await leaveRequest.update({ status: 'Approved', paid_status });
    getIo().emit('leave:approved', {
          employee_id: leaveRequest.employee_id,
          status: 'Approved',
          paid_status,
          leaveRequest
        });
    res.json({ message: `Leave approved as ${paid_status}`, leaveRequest });
  } catch (error) {
    console.error('Error approving leave:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
