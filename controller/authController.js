const { Organization, Trial, Subscription } = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const {sendOtpEmail} = require("../utils/email");
const {generateOTP} = require("../utils/otp");
const OTP_EXPIRY_SECONDS = 300; 
const {
  signupSchema,
  verifyOtpSchema,
  loginSchema,
  listOrganizationsQuerySchema
} = require('../middleware/validation');

exports.signup = async (req, res) => {
  const { error } = signupSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const { name, email, password } = req.body;
    const orgExists = await Organization.findOne({ where: { email } });
    if (orgExists) return res.status(400).json({ error: 'Account already registered.' });
    const otp = generateOTP();
    const otp_time = new Date();
    const hashedPassword = await bcrypt.hash(password, 10);
    await Organization.create({
      name,
      email,
      password: hashedPassword,
      otp,
      otp_time,
      isVerified: false,
      status: 'pending'
    });
    await sendOtpEmail(email, otp);
    res.status(200).json({ message: 'OTP sent to your email. Please verify to complete signup.' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.verifyOtp = async (req, res) => {
   const { error } = verifyOtpSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const { email, otp } = req.body;
    const organization = await Organization.findOne({ where: { email } });
    if (!organization) return res.status(404).json({ error: 'Account not found.' });

    // Debug: Log organization object
    console.log('Organization fetched:', organization.toJSON());

    const otpExpiry = new Date(organization.otp_time);
    otpExpiry.setSeconds(otpExpiry.getSeconds() + OTP_EXPIRY_SECONDS);
    if (organization.otp !== otp) return res.status(400).json({ error: 'Invalid OTP.' });
    if (new Date() > otpExpiry) return res.status(400).json({ error: 'OTP expired.' });

    organization.isVerified = true;
    organization.otp = null;
    organization.otp_time = null;
    await organization.save();

    // Debug: Log organization_id before trial creation
    console.log('organization.organization_id:', organization.organization_id);

    const start = new Date();
    const end = new Date();
    end.setDate(start.getDate() + 7);

    const trial = await Trial.create({
      organization_id: organization.organization_id,
      start_date: start,
      end_date: end,
      status: 'Active'
    });

    // Debug: Log created trial
    console.log("Trial created:", trial.toJSON());

    res.status(201).json({ message: 'OTP Verified' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  const { error } = loginSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const { email, password } = req.body;
    const organization = await Organization.findOne({ where: { email } });
    if (!organization) return res.status(404).json({ error: 'Account not found' });
    if (!organization.isVerified) return res.status(403).json({ error: 'Email not verified.' });
    if (!organization.is_active) return res.status(403).json({ error: 'Account is inactive' });

    if (organization.status !== 'approved') {
      return res.status(403).json({ error: 'Your account is pending approval by the super admin.' });
    }

    const valid = await bcrypt.compare(password, organization.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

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
        error: 'Your trial has expired and you have not subscribed. Please subscribe!'
      });
    }

    const token = jwt.sign(
      { organization_id: organization.organization_id },
      process.env.JWT_TOKEN,
      { expiresIn: '1d' }
    );

    res.json({ message: 'Login successful', token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.listOrganizations = async (req, res) => {
  const { error } = listOrganizationsQuerySchema.validate(req.query);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const { search = '', status, page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = {};
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }
    if (status) {
      where.status = status;
    }
    const { count, rows } = await Organization.findAndCountAll({
      where,
      offset,
      limit: parseInt(limit),
      order: [['organization_id', 'DESC']]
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
