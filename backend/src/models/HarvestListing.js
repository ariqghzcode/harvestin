const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('HarvestListing', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    farmerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    commodityName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    seasonType: {
      type: DataTypes.ENUM('regular', 'seasonal'),
      allowNull: false,
      defaultValue: 'regular',
    },
    harvestStatus: {
      type: DataTypes.ENUM('ready_stock', 'pre_order', 'out_of_stock'),
      allowNull: false,
      defaultValue: 'ready_stock',
    },
    basePricePerKg: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    availableQuantityKg: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    minOrderQtyKg: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 1,
    },
    unit: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'kg',
    },
    projectedHarvestDate: {
      type: DataTypes.DATEONLY,
      allowNull: true, // Untuk komoditas musiman (misal Nov 2026)
    },
    photos: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    iconEmoji: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
  }, {
    tableName: 'harvest_listings',
    timestamps: true,
  });
};
