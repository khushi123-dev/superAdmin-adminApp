const { subscribe } = require('../controller/subscriptionController');
const { SubscriptionPlan, Subscription, Payment, OrganizationStripeCustomer } = require('../models');
const { mockRes } = require('../utils/setupMocks');

const mockEmit = jest.fn(); 

jest.mock('../models');
jest.mock('../socket', () => ({
  getIo: () => ({ emit: mockEmit }) 
}));
jest.mock('../utils/stripe', () => ({
  customers: { create: jest.fn() },
  paymentMethods: { create: jest.fn(), attach: jest.fn() },
  paymentIntents: { create: jest.fn() }
}));

describe('Subscription API', () => {
  let req, res;
  const stripe = require('../utils/stripe');

  beforeEach(() => {
    jest.clearAllMocks();
    req = {
      body: { plan_id: 1, customer_email: 'c@test.com', token: 'tok' },
      user: { organization_id: 1 }
    };
    res = mockRes();

    SubscriptionPlan.findByPk.mockResolvedValue({
      plan_id: 1,
      price: 10,
      duration_months: 1
    });
    Subscription.create.mockResolvedValue({});
    Payment.create.mockResolvedValue({});
    OrganizationStripeCustomer.findOne.mockResolvedValue(null);
    OrganizationStripeCustomer.create = jest.fn().mockResolvedValue(true);
  });

  it('should reject if subscription plan is missing', async () => {
    SubscriptionPlan.findByPk.mockResolvedValue(null); 

    await subscribe(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Invalid plan selected'
    });
  });

  it('should complete subscription and emit event', async () => {
    stripe.customers.create.mockResolvedValue({ id: 'cus_123' });
    stripe.paymentMethods.create.mockResolvedValue({ id: 'pm_123' });
    stripe.paymentMethods.attach.mockResolvedValue(true);
    stripe.paymentIntents.create.mockResolvedValue({ status: 'succeeded' });

    await subscribe(req, res);

    expect(mockEmit).toHaveBeenCalledWith( 
      'subscription:updated',
      expect.objectContaining({
        organization_id: 1,
        status: 'active',
        plan_id: 1
      })
    );

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Subscription activated and payment successful!'
    });
  });
});
