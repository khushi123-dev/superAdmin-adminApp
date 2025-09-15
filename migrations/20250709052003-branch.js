'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('branches', {
      branch_id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      office_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'organizationProfiles',
          key: 'office_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },   
      address: Sequelize.STRING,
      city: Sequelize.STRING,
      state: Sequelize.STRING,
      country: Sequelize.STRING,
      zip_code: Sequelize.STRING,
      phone: Sequelize.STRING,
      working_hours: Sequelize.JSON,
      timezone: Sequelize.STRING,
      is_primary: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      total_work_time: {
        type: Sequelize.INTEGER, 
        allowNull: false,
        defaultValue: 480 
      }, 
      clock_in_time: {
        type: Sequelize.TIME,
        allowNull: false,
        defaultValue: '09:15:00'
      },
      monthly_paid_leaves:{
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1 
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('branches');
  }
};
