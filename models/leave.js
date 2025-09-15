'use strict';
module.exports = (sequelize, DataTypes) => {
  const Leave = sequelize.define('Leave', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    employee_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    branch_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    from_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    to_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('Pending', 'Approved', 'Rejected'),
      allowNull: false,
      defaultValue: 'Pending'
    },
    paid_status: {
      type: DataTypes.ENUM('Paid', 'Unpaid'),
      allowNull: true
    }
  }, {
    tableName: 'leaves',
    timestamps: true
  });

  Leave.associate = function(models) {
    Leave.belongsTo(models.Employee, { foreignKey: 'employee_id' });
    Leave.belongsTo(models.Branch, { foreignKey: 'branch_id' });
  };

  return Leave;
};
