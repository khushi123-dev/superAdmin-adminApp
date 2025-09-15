// models/trial.js
'use strict';
module.exports = (sequelize, DataTypes) => {
  const Trial = sequelize.define('Trial', {
    trial_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    organization_id: DataTypes.INTEGER,
    start_date: DataTypes.DATE,
    end_date: DataTypes.DATE,
    status: DataTypes.ENUM('Active', 'Expired')
  }, {
    tableName: 'Trials',
    timestamps: false
  });

  Trial.associate = function(models) {
    Trial.belongsTo(models.Organization, { foreignKey: 'organization_id' });
  };

  return Trial;
};
