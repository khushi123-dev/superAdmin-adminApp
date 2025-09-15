'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('employee_documents', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      employee_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Employees', key: 'employee_id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'     
      },
      doc_type: { type: Sequelize.STRING, allowNull: false }, // e.g., 'PAN_CARD', 'AADHAR_CARD', 'BANK_PASSBOOK'
      doc_url: { type: Sequelize.STRING, allowNull: false },
      verified: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false }, // Verified by admin/HR
      uploaded_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('employee_documents');
  }
};
