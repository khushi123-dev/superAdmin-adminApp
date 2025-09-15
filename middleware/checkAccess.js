const { Trial, Subscription } = require('../models');
const { Op } = require('sequelize');

module.exports = async (req, res, next) => {
  try {
    const organization_id = req.user.organization_id;
    const now = new Date();
    const activeTrial = await Trial.findOne({
      where: {
        organization_id,
        status: 'Active',
        end_date: { [Op.gt]: now }
      }
    });
    const activeSubscription = await Subscription.findOne({
      where: {
        organization_id,
        is_active: true,
        end_date: { [Op.gt]: now }
      }
    });
    if (activeTrial || activeSubscription) {
      return next();
    }
    return res.status(403).json({ error: 'Your trial has expired and you have not subscribed.' });
  } catch (err) {
    res.status(500).json({ error: 'Access check failed.' });
  }
};
