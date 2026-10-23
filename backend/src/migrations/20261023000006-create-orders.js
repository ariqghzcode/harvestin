'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('orders', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      orderNumber: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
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
      umkmId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'umkm_profiles',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      harvestListingId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'harvest_listings',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      quantity: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      unit: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'kg',
      },
      listingPricePerUnit: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },
      currentOfferedPrice: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },
      agreedPricePerUnit: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: true,
      },
      totalAgreedAmount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: true,
      },
      negotiationStatus: {
        type: Sequelize.ENUM(
          'bidding',
          'counter_offered',
          'deal_agreed',
          'in_fulfillment',
          'ready_for_pickup',
          'completed',
          'cancelled',
          'rejected'
        ),
        defaultValue: 'bidding',
        allowNull: false,
      },
      lastOfferedBy: {
        type: Sequelize.ENUM('umkm', 'petani'),
        allowNull: false,
        defaultValue: 'umkm',
      },
      deliveryMethod: {
        type: Sequelize.ENUM('pickup', 'delivery', 'transfer'),
        allowNull: false,
        defaultValue: 'pickup',
      },
      paymentMethod: {
        type: Sequelize.ENUM('cod_cash', 'direct_transfer'),
        allowNull: false,
        defaultValue: 'cod_cash',
      },
      deliveryAddress: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      agreedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      completedAt: {
        type: Sequelize.DATE,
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
    await queryInterface.dropTable('orders');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_orders_negotiationStatus";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_orders_lastOfferedBy";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_orders_deliveryMethod";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_orders_paymentMethod";');
  },
};
