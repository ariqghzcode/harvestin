const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Order', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    orderNumber: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true, // e.g. HB-2026-081
    },
    farmerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    umkmId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    harvestListingId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    unit: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'kg',
    },
    // Harga patokan awal dari listing petani
    listingPricePerUnit: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    // Harga tawar-menawar yang sedang aktif
    currentOfferedPrice: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    // Harga final per unit setelah kedua pihak sepakat (Deal Locked)
    agreedPricePerUnit: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    // Total nominal kesepakatan (quantity * agreedPricePerUnit)
    totalAgreedAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    // Status alur tawar-menawar ala inDrive
    negotiationStatus: {
      type: DataTypes.ENUM(
        'bidding',          // UMKM baru mengajukan tawaran awal
        'counter_offered',  // Petani mengajukan harga tawar balik
        'deal_agreed',      // Kedua pihak sepakat pada harga final (Deal Locked)
        'in_fulfillment',   // Petani memanen/menyiapkan bahan baku
        'ready_for_pickup', // Barang siap diambil/dikirim
        'completed',        // Serah terima & pelunasan COD/Transfer selesai
        'cancelled',        // Dibatalkan oleh UMKM
        'rejected'          // Ditolak oleh Petani
      ),
      defaultValue: 'bidding',
      allowNull: false,
    },
    // Menandai siapa yang mengajukan harga penawaran terakhir
    lastOfferedBy: {
      type: DataTypes.ENUM('umkm', 'petani'),
      allowNull: false,
      defaultValue: 'umkm',
    },
    deliveryMethod: {
      type: DataTypes.ENUM('pickup', 'delivery', 'transfer'),
      allowNull: false,
      defaultValue: 'pickup',
    },
    paymentMethod: {
      type: DataTypes.ENUM('cod_cash', 'direct_transfer'),
      allowNull: false,
      defaultValue: 'cod_cash',
    },
    deliveryAddress: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    agreedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  }, {
    tableName: 'orders',
    timestamps: true,
  });
};
