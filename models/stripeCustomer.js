'use strict';
module.exports = (sequelize, DataTypes) => {
  const OrganizationStripeCustomer = sequelize.define('OrganizationStripeCustomer', {
    organization_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true
    },
    stripe_customer_id: {
      type: DataTypes.STRING,
      allowNull: false
    }
  });
  return OrganizationStripeCustomer;
};
