'use strict';

module.exports = (sequelize, DataTypes) => {
  const Branch = sequelize.define('Branch', {
    branch_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    office_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    address: DataTypes.STRING,
    city: DataTypes.STRING,
    state: DataTypes.STRING,
    country: DataTypes.STRING,
    zip_code: DataTypes.STRING,
    phone: DataTypes.STRING,
    working_hours: DataTypes.JSON,
    timezone: DataTypes.STRING,
    is_primary: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    total_work_time: {
        type: DataTypes.INTEGER, 
        allowNull: false,
        defaultValue: 480 
    }, 
    clock_in_time: {
        type: DataTypes.TIME,
        allowNull: false,
        defaultValue: '09:15:00'
    },
    monthly_paid_leaves:{
       type: DataTypes.INTEGER,
       allowNull: false,
       defaultValue: 1 
      },
  }, {
    tableName: 'branches',
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  });

  Branch.associate = function(models) {
    Branch.belongsTo(models.organizationProfile, {
      foreignKey: 'office_id',
      targetKey: 'office_id',
      as: 'organizationProfile'
    });
    Branch.hasMany(models.Leave, { foreignKey: 'branch_id', as: 'leaves' });
  };

  return Branch;
};
