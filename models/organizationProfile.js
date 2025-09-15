'use strict';
module.exports = (sequelize, DataTypes) => {
  const OrganizationProfile = sequelize.define('organizationProfile', {
    office_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    organization_id: {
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
    timezone: DataTypes.STRING,email: DataTypes.STRING,
    working_hours: DataTypes.JSON,
    timezone: DataTypes.STRING,
    is_primary: {
      type: DataTypes.BOOLEAN,
      allowNull:false,
      defaultValue: false
    },
    createdAt: {
      allowNull: false,
      type: DataTypes.DATE,
      defaultValue: DataTypes.now
      },
    updatedAt: {
      allowNull: false,
      type: DataTypes.DATE,
      defaultValue: DataTypes.now
    } 
  }, {
    tableName: 'organizationProfiles',
    timestamps: true
  });

  OrganizationProfile.associate = function(models) {
    OrganizationProfile.belongsTo(models.Organization, { foreignKey: 'organization_id' });
  };

  return OrganizationProfile;
};
