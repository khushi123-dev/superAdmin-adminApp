'use strict';
module.exports = (sequelize, DataTypes) => {
  const Employee = sequelize.define('Employee', {
    employee_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    organization_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    name: DataTypes.STRING,
    email: {
      type: DataTypes.STRING,
      unique: true
    },
    phone: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    role: DataTypes.STRING,
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    tableName: 'Employees',
    timestamps: false
  });

  Employee.associate = function(models) {
    Employee.belongsTo(models.Organization, { foreignKey: 'organization_id' });
    Employee.hasMany(models.EmployeeLogin, { foreignKey: 'employee_id' });
    Employee.hasMany(models.Leave, { foreignKey: 'employee_id', as: 'leaves' });
    Employee.hasMany(models.EmployeeDocument, { foreignKey: 'employee_id', as: 'documents' });
  };

  return Employee;
};
