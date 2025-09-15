'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('SubscriptionPlans', [
      {
        name: 'Basic',
        billing_cycle: 'Monthly',
        duration_months: 1,
        price: 9.99,
        features: JSON.stringify(['Email Support', 'Limited Access']),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Premium',
        billing_cycle: 'Yearly',
        duration_months: 12,
        price: 99.99,
        features: JSON.stringify(['Priority Support', 'Unlimited Access', 'Analytics']),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('SubscriptionPlans', null, {});
  }
};
