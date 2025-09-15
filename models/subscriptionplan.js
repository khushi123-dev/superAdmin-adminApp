// models/subscriptionplan.js
'use strict';
module.exports = (sequelize, DataTypes) => {
  const SubscriptionPlan = sequelize.define('SubscriptionPlan', {
    plan_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.ENUM('Basic', 'Premium'),
      allowNull: false
    },
    duration_months: DataTypes.INTEGER,
    price: DataTypes.DECIMAL(10, 2)
  }, {
    tableName: 'SubscriptionPlans',
    timestamps: false
  });

  SubscriptionPlan.associate = function(models) {
    SubscriptionPlan.hasMany(models.Subscription, { foreignKey: 'plan_id' });
  };

  return SubscriptionPlan;
};
