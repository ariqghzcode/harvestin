const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('UmkmProfile', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
    },
    businessName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    businessType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'warung', // warung, katering, restoran, toko_kelontong
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    districtName: {
      type: DataTypes.STRING(100),
      allowNull: true, // e.g. Bandung Kulon
    },
    location: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: false,
    },
    longitude: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: false,
    },
    contactPerson: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
  }, {
    tableName: 'umkm_profiles',
    timestamps: true,
  });
};
