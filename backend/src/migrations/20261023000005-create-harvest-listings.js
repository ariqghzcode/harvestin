'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('harvest_listings', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      farmerId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'farmer_profiles',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      categoryId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'categories',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      commodityName: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      seasonType: {
        type: Sequelize.ENUM('regular', 'seasonal'),
        allowNull: false,
        defaultValue: 'regular',
      },
      harvestStatus: {
        type: Sequelize.ENUM('ready_stock', 'pre_order', 'out_of_stock'),
        allowNull: false,
        defaultValue: 'ready_stock',
      },
      basePricePerKg: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },
      availableQuantityKg: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },
      minOrderQtyKg: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 1,
      },
      unit: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'kg',
      },
      projectedHarvestDate: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },
      photos: {
        type: Sequelize.ARRAY(Sequelize.STRING),
        defaultValue: [],
      },
      iconEmoji: {
        type: Sequelize.STRING(10),
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('harvest_listings');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_harvest_listings_seasonType";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_harvest_listings_harvestStatus";');
  },
};
