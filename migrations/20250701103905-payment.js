'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Payments', {
      payment_id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      organization_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'Organizations',
          key: 'organization_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      amount: Sequelize.DECIMAL(10, 2),
      payment_date: Sequelize.DATE,
      payment_method: {
        type: Sequelize.ENUM('Stripe'),
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('Success', 'Failed')
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Payments');
  }
};
