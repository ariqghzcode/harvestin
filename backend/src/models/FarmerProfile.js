const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('FarmerProfile', {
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
    farmName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    poktanName: {
      type: DataTypes.STRING(150),
      allowNull: true, // Nama kelompok tani
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    // Titik koordinat spasial GeoJSON Point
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
    landAreaHectares: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: true,
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    ratingAverage: {
      type: DataTypes.DECIMAL(3, 2),
      defaultValue: 0.00,
    },
    totalReviews: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  }, {
    tableName: 'farmer_profiles',
    timestamps: true,
  });
};
