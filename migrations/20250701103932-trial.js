'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Trials', {
      trial_id: {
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
      start_date: Sequelize.DATE,
      end_date: Sequelize.DATE,
      status: {
        type: Sequelize.ENUM('Active', 'Expired')
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Trials');
  }
};
