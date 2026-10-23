const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Category', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true, // rempah, sayur, buah, palawija
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    iconEmoji: {
      type: DataTypes.STRING(10),
      allowNull: true, // 🌶️, 🥬, 🥭, 🌾
    },
  }, {
    tableName: 'categories',
    timestamps: true,
  });
};
