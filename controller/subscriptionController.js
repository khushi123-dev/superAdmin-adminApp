const stripe = require('../utils/stripe')
const { SubscriptionPlan,Subscription,Payment } = require('../models');
const { OrganizationStripeCustomer } = require('../models');
const { hashSync } = require('bcrypt');      
const { getTask } = require('node-cron');
const { getIo } = require('../socket');
const {
  subscribeSchema,
  listSubscriptionsQuerySchema
} = require('../middleware/validation');

exports.subscribe = async (req, res) => {
  const { error } = subscribeSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const { plan_id,customer_email,token} = req.body;
    const organization_id = req.user.organization_id;
    const plan = await SubscriptionPlan.findByPk(plan_id);
    if (!plan) return res.status(400).json({ error: 'Invalid plan selected' });
    let orgStripeCustomer = await OrganizationStripeCustomer.findOne({ where: { organization_id } });
    let stripeCustomerId;
    if (!orgStripeCustomer) {
      const customer = await stripe.customers.create({
        email: customer_email,
        metadata: { organization_id }
      });
      orgStripeCustomer = await OrganizationStripeCustomer.create({
        organization_id,
        stripe_customer_id: customer.id
      });
      stripeCustomerId = customer.id;
    } else {
      stripeCustomerId = orgStripeCustomer.stripe_customer_id;
    }
    const paymentMethod = await stripe.paymentMethods.create({
      type: 'card',
      card: { token }
    });
    await stripe.paymentMethods.attach(paymentMethod.id, { customer: stripeCustomerId });
        const amount = Math.round(plan.price * 100);
  
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
      customer: stripeCustomerId,
      payment_method: paymentMethod.id,
      confirm: true,
      capture_method: 'automatic',
      payment_method_types: ['card']  

    });

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ error: 'Payment failed.' });
    }

    const now = new Date();
    const end_date = new Date();
    end_date.setMonth(now.getMonth() + plan.duration_months);

    await Subscription.update({ is_active: false }, {
      where: { organization_id, is_active: true }
    });
    await Subscription.create({
      organization_id,
      plan_id,
      start_date: now,
      end_date,
      is_trial: false
    });

    await Payment.create({
      organization_id,
      amount: plan.price,
      payment_method: 'Stripe',
      status: 'Success',
      payment_date: now
    });
    getIo().emit('subscription:updated', {
      organization_id,
      plan_id,
      status: 'active',
      amount: plan.price
    });
    res.status(201).json({ message: 'Subscription activated and payment successful!' });
  } catch (err) {
    console.log("Error in srtipe payment API : ",err.message)
    res.status(500).json({ error: err.message });
  }  
}

exports.listSubscriptions = async (req, res) => {
  const { error } = listSubscriptionsQuerySchema.validate(req.query);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const organization_id = req.user.organization_id;
    const { search = '', page = 1, limit = 10, is_active, is_trial } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = { organization_id };
    if (typeof is_active !== 'undefined') where.is_active = is_active === 'true';
    if (typeof is_trial !== 'undefined') where.is_trial = is_trial === 'true';
    if (search) {
      const plans = await SubscriptionPlan.findAll({
        where: { name: { [Op.like]: `%${search}%` } },
        attributes: ['plan_id']
      });
      const planIds = plans.map(plan => plan.plan_id);
      where[Op.or] = [
        { plan_id: { [Op.in]: planIds } }
      ];
    }
    const { count, rows } = await Subscription.findAndCountAll({
      where,
      offset,
      limit: parseInt(limit),
      order: [['subscription_id', 'DESC']],
      include: [{ model: SubscriptionPlan }]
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
