// models/subscription.js
'use strict';
module.exports = (sequelize, DataTypes) => {
  const Subscription = sequelize.define('Subscription', {
    subscription_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    organization_id: DataTypes.INTEGER,
    plan_id: DataTypes.INTEGER,
    start_date: DataTypes.DATE,
    end_date: DataTypes.DATE,
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    is_trial: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  }, {
    tableName: 'Subscriptions',
    timestamps: false
  });

  Subscription.associate = function(models) {
    Subscription.belongsTo(models.Organization, { foreignKey: 'organization_id' });
    Subscription.belongsTo(models.SubscriptionPlan, { foreignKey: 'plan_id' });
  };

  return Subscription;
};
