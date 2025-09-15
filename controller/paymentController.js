const { Payment } = require('../models');
const { Op } = require('sequelize');
const {
  getAdminPaymentsQuerySchema,
  paymentIdParamSchema
} = require('../middleware/validation');

exports.getAdminPayments = async (req, res) => {
   const { error } = getAdminPaymentsQuerySchema.validate(req.query);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const organization_id = req.user.organization_id;
    const { search = '', page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = { organization_id };
    if (search) {
      where[Op.or] = [
        { payment_method: { [Op.like]: `%${search}%` } },
        { status: { [Op.like]: `%${search}%` } },
        { amount: { [Op.like]: `%${search}%` } },
        { payment_date: { [Op.like]: `%${search}%` } }
      ];
    }
    const { count, rows } = await Payment.findAndCountAll({
      where,
      offset,
      limit: parseInt(limit),
      order: [['payment_date', 'DESC']]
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

exports.getSinglePayments = async (req, res) => {
    const { error } = paymentIdParamSchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const organization_id = req.user.organization_id;
    const payment_id = req.params.payment_id;
    const payments = await Payment.findOne({
      where: { payment_id, organization_id }
    });
    if (!payments) {
      return res.status(404).json({ error: 'payment not found' });
    }
    res.json(payments);
  } catch (err) {
    console.log("Error on get single payment API : ", err);
    res.status(500).json({ error: err.message });
  }
};