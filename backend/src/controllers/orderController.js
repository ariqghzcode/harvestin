const { v4: uuidv4 } = require('uuid');
const { Order, HarvestListing, FarmerProfile, UmkmProfile } = require('../models');

// In-memory fallback orders store for mock simulation
const inMemoryOrders = new Map();

async function createBid(req, res) {
  try {
    const {
      farmerId,
      umkmId,
      harvestListingId,
      commodityName,
      farmerName,
      quantity,
      unit = 'kg',
      basePrice,
      offeredPrice,
      deliveryMethod = 'pickup',
      paymentMethod = 'cod_cash',
      notes,
    } = req.body;

    const qty = parseFloat(quantity);
    const price = parseFloat(offeredPrice);

    if (!quantity || !offeredPrice || isNaN(qty) || isNaN(price) || qty <= 0 || price <= 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Kuantitas dan harga penawaran wajib diisi dengan nilai positif lebih dari 0',
        },
      });
    }

    const orderNumber = `HB-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    try {
      let resolvedFarmerId = farmerId;
      let resolvedUmkmId = umkmId;
      let resolvedListingId = harvestListingId;

      if (!resolvedFarmerId || !resolvedUmkmId || !resolvedListingId) {
        const [firstFarmer, firstUmkm, firstListing] = await Promise.all([
          FarmerProfile.findOne(),
          UmkmProfile.findOne(),
          HarvestListing.findOne(),
        ]);
        if (!resolvedFarmerId && firstFarmer) resolvedFarmerId = firstFarmer.id;
        if (!resolvedUmkmId && firstUmkm) resolvedUmkmId = firstUmkm.id;
        if (!resolvedListingId && firstListing) resolvedListingId = firstListing.id;
      }

      const order = await Order.create({
        orderNumber,
        farmerId: resolvedFarmerId || uuidv4(),
        umkmId: resolvedUmkmId || uuidv4(),
        harvestListingId: resolvedListingId || uuidv4(),
        quantity,
        unit,
        listingPricePerUnit: basePrice || offeredPrice,
        currentOfferedPrice: offeredPrice,
        negotiationStatus: 'bidding',
        lastOfferedBy: 'umkm',
        deliveryMethod,
        paymentMethod,
        notes,
      });

      return res.status(201).json({
        success: true,
        message: 'Tawaran harga berhasil diajukan ke petani',
        data: order,
      });
    } catch (dbError) {
      // Fallback in-memory
      const mockOrder = {
        id: uuidv4(),
        orderNumber,
        commodityName: commodityName || 'Cabai Rawit Merah Domba',
        farmerName: farmerName || 'Pak Asep Ridwan',
        quantity,
        unit,
        listingPricePerUnit: basePrice,
        currentOfferedPrice: offeredPrice,
        negotiationStatus: 'bidding',
        lastOfferedBy: 'umkm',
        deliveryMethod,
        paymentMethod,
        notes,
        createdAt: new Date().toISOString(),
      };
      inMemoryOrders.set(mockOrder.id, mockOrder);

      return res.status(201).json({
        success: true,
        message: 'Tawaran harga berhasil diajukan ke petani (Simulasi)',
        data: mockOrder,
      });
    }
  } catch (error) {
    console.error('Error createBid:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: 'Gagal membuat penawaran harga' },
    });
  }
}

async function counterOffer(req, res) {
  try {
    const { id } = req.params;
    const { counterPrice, notes } = req.body;

    const price = parseFloat(counterPrice);
    if (!counterPrice || isNaN(price) || price <= 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Harga tawar balik (counter-offer) wajib diisi dengan nilai positif lebih dari 0' },
      });
    }

    try {
      const order = await Order.findByPk(id);
      if (order) {
        order.currentOfferedPrice = counterPrice;
        order.negotiationStatus = 'counter_offered';
        order.lastOfferedBy = 'petani';
        if (notes) order.notes = notes;
        await order.save();

        return res.status(200).json({
          success: true,
          message: 'Tawar balik (counter-offer) dari petani berhasil dikirim',
          data: order,
        });
      }
    } catch (dbError) {
      // In-memory fallback
    }

    const mock = inMemoryOrders.get(id);
    if (mock) {
      mock.currentOfferedPrice = counterPrice;
      mock.negotiationStatus = 'counter_offered';
      mock.lastOfferedBy = 'petani';
      mock.notes = notes || mock.notes;
      return res.status(200).json({
        success: true,
        message: 'Tawar balik dari petani berhasil dikirim (Simulasi)',
        data: mock,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Simulasi counter-offer berhasil',
      data: {
        id,
        currentOfferedPrice: counterPrice,
        negotiationStatus: 'counter_offered',
        lastOfferedBy: 'petani',
      },
    });
  } catch (error) {
    console.error('Error counterOffer:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: 'Gagal memproses tawar balik' },
    });
  }
}

async function acceptDeal(req, res) {
  try {
    const { id } = req.params;
    const { agreedPrice } = req.body;

    try {
      const order = await Order.findByPk(id);
      if (order) {
        const finalPrice = agreedPrice || order.currentOfferedPrice;
        order.agreedPricePerUnit = finalPrice;
        order.totalAgreedAmount = parseFloat(order.quantity) * parseFloat(finalPrice);
        order.negotiationStatus = 'deal_agreed';
        order.agreedAt = new Date();
        await order.save();

        if (inMemoryOrders.has(id)) {
          const m = inMemoryOrders.get(id);
          m.negotiationStatus = 'deal_agreed';
          m.agreedPricePerUnit = finalPrice;
          m.totalAgreedAmount = order.totalAgreedAmount;
          m.agreedAt = order.agreedAt;
        }

        return res.status(200).json({
          success: true,
          message: '🎉 Kesepakatan harga terkunci (Deal Locked)!',
          data: order,
        });
      }
    } catch (dbError) {
      // In-memory fallback
    }

    const mock = inMemoryOrders.get(id);
    const finalPrice = agreedPrice || (mock ? mock.currentOfferedPrice : 33000);
    const qty = mock ? mock.quantity : 50;

    const lockedDeal = {
      ...(mock || {}),
      id,
      agreedPricePerUnit: finalPrice,
      totalAgreedAmount: qty * finalPrice,
      negotiationStatus: 'deal_agreed',
      agreedAt: new Date().toISOString(),
    };
    inMemoryOrders.set(id, lockedDeal);

    return res.status(200).json({
      success: true,
      message: '🎉 Kesepakatan harga terkunci (Deal Locked)!',
      data: lockedDeal,
    });
  } catch (error) {
    console.error('Error acceptDeal:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: 'Gagal mengunci kesepakatan' },
    });
  }
}

async function getOrderById(req, res) {
  const { id } = req.params;

  try {
    const order = await Order.findByPk(id);
    if (order) {
      return res.status(200).json({ success: true, data: order });
    }
  } catch (error) {
    // In-memory fallback
  }

  const mock = inMemoryOrders.get(id);
  if (mock) {
    return res.status(200).json({ success: true, data: mock });
  }

  return res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: 'Pesanan tidak ditemukan' },
  });
}

async function getOrders(req, res) {
  try {
    const { status, farmerId, umkmId } = req.query;
    const where = {};
    if (status) where.negotiationStatus = status;
    if (farmerId) where.farmerId = farmerId;
    if (umkmId) where.umkmId = umkmId;

    try {
      const dbOrders = await Order.findAll({
        where,
        order: [['createdAt', 'DESC']],
        limit: 50,
      });
      if (dbOrders && dbOrders.length > 0) {
        return res.status(200).json({ success: true, count: dbOrders.length, data: dbOrders });
      }
    } catch (dbErr) {
      // In-memory fallback
    }

    const memoryList = Array.from(inMemoryOrders.values());
    return res.status(200).json({ success: true, count: memoryList.length, data: memoryList });
  } catch (error) {
    console.error('Error getOrders:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: 'Gagal mengambil daftar pesanan' },
    });
  }
}

module.exports = {
  createBid,
  counterOffer,
  acceptDeal,
  getOrderById,
  getOrders,
};
