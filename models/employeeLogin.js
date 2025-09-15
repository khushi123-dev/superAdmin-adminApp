'use strict';
module.exports = (sequelize, DataTypes) => {
  const EmployeeLogin = sequelize.define('EmployeeLogin', {
    id: { 
      type: DataTypes.INTEGER,
      autoIncrement: true, 
      primaryKey: true 
    },
    employee_id: {
      type: DataTypes.INTEGER, 
      allowNull: false 
    },
    login_time: { 
      type: DataTypes.DATE, 
      allowNull: false, 
      defaultValue: DataTypes.NOW 
    }
  }, {
    tableName: 'EmployeeLogins',
    timestamps: false
  });

  EmployeeLogin.associate = function(models) {
    EmployeeLogin.belongsTo(models.Employee, { foreignKey: 'employee_id' });
  };

  return EmployeeLogin; 
};
