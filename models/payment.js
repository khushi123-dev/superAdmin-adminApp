// models/payment.js
'use strict';
module.exports = (sequelize, DataTypes) => {
  const Payment = sequelize.define('Payment', {
    payment_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    organization_id: DataTypes.INTEGER,
    amount: DataTypes.DECIMAL(10, 2),
    payment_date: DataTypes.DATE,
    payment_method: {
      type: DataTypes.ENUM('Stripe'),
      allowNull: false
    },
    status: DataTypes.ENUM('Success', 'Failed')
  }, {
    tableName: 'Payments',
    timestamps: false
  });

  Payment.associate = function(models) {
    Payment.belongsTo(models.Organization, { foreignKey: 'organization_id' });
  };

  return Payment;
};
