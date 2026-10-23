const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Review', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    orderId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
    },
    farmerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    umkmId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    rating: {
      type: DataTypes.DECIMAL(2, 1),
      allowNull: false,
      validate: { min: 1, max: 5 },
    },
    freshnessScore: {
      type: DataTypes.DECIMAL(2, 1),
      allowNull: true,
      validate: { min: 1, max: 5 },
    },
    accuracyScore: {
      type: DataTypes.DECIMAL(2, 1),
      allowNull: true,
      validate: { min: 1, max: 5 },
    },
    onTimeScore: {
      type: DataTypes.DECIMAL(2, 1),
      allowNull: true,
      validate: { min: 1, max: 5 },
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    reviewPhotos: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    farmerReply: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  }, {
    tableName: 'reviews',
    timestamps: true,
  });
};
