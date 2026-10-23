const bcrypt = require('bcryptjs');
const { Sequelize } = require('sequelize');
const {
  sequelize,
  User,
  FarmerProfile,
  UmkmProfile,
  Category,
  HarvestListing,
  Order,
  Review,
} = require('../models');
const { mockUmkm, mockCategories, mockFarmers, mockReviews } = require('../data/mockData');

async function runSeeder() {
  console.log('🌾 Running HarvestIn Initial Seeder...');

  const t = await sequelize.transaction();

  try {
    // 1. Sync Models (alter table if needed)
    await sequelize.sync({ alter: true });
    console.log('✓ Tables synced successfully.');

    // 2. Hash default password
    const salt = await bcrypt.genSalt(12);
    const defaultPasswordHash = await bcrypt.hash('HarvestIn2026!', salt);

    // 3. Seed Categories
    const categoryMap = {};
    for (const cat of mockCategories) {
      const [categoryRecord] = await Category.findOrCreate({
        where: { slug: cat.slug },
        defaults: {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          iconEmoji: cat.iconEmoji,
        },
        transaction: t,
      });
      categoryMap[cat.slug] = categoryRecord.id;
    }
    console.log(`✓ Seeded ${Object.keys(categoryMap).length} categories.`);

    // 4. Seed UMKM (Warung Bu Siti)
    const [umkmUser] = await User.findOrCreate({
      where: { email: 'busiti@warung.id' },
      defaults: {
        name: 'Siti Rahmawati',
        email: 'busiti@warung.id',
        phoneNumber: '081234567890',
        passwordHash: defaultPasswordHash,
        role: 'umkm',
      },
      transaction: t,
    });

    const [umkmProfile] = await UmkmProfile.findOrCreate({
      where: { userId: umkmUser.id },
      defaults: {
        userId: umkmUser.id,
        businessName: mockUmkm.businessName,
        businessType: 'warung',
        districtName: mockUmkm.districtName,
        address: mockUmkm.address,
        latitude: mockUmkm.latitude,
        longitude: mockUmkm.longitude,
        location: {
          type: 'Point',
          coordinates: [mockUmkm.longitude, mockUmkm.latitude],
          crs: { type: 'name', properties: { name: 'EPSG:4326' } },
        },
      },
      transaction: t,
    });
    console.log(`✓ Seeded UMKM profile: ${mockUmkm.businessName}.`);

    // 5. Seed Farmers & Listings
    for (const farmerData of mockFarmers) {
      const email = `${farmerData.name.toLowerCase().replace(/[^a-z]/g, '')}@petani.id`;
      const [farmerUser] = await User.findOrCreate({
        where: { email },
        defaults: {
          name: farmerData.name,
          email,
          phoneNumber: `08${Math.floor(1000000000 + Math.random() * 9000000000)}`,
          passwordHash: defaultPasswordHash,
          role: 'farmer',
        },
        transaction: t,
      });

      const [farmerProfile] = await FarmerProfile.findOrCreate({
        where: { userId: farmerUser.id },
        defaults: {
          userId: farmerUser.id,
          farmName: `Kebun ${farmerData.name}`,
          poktanName: farmerData.group,
          address: farmerData.address,
          latitude: farmerData.lat,
          longitude: farmerData.lng,
          location: {
            type: 'Point',
            coordinates: [farmerData.lng, farmerData.lat],
            crs: { type: 'name', properties: { name: 'EPSG:4326' } },
          },
          isVerified: true,
          ratingAverage: farmerData.rating,
          totalReviews: farmerData.reviewCount,
        },
        transaction: t,
      });

      const categoryId = categoryMap[farmerData.category] || Object.values(categoryMap)[0];
      const [listing] = await HarvestListing.findOrCreate({
        where: {
          farmerId: farmerProfile.id,
          commodityName: farmerData.commodity,
        },
        defaults: {
          farmerId: farmerProfile.id,
          categoryId,
          commodityName: farmerData.commodity,
          description: `${farmerData.commodity} berkualitas prima dari ${farmerData.group}.`,
          seasonType: farmerData.season,
          harvestStatus: farmerData.status === 'ready' ? 'ready_stock' : 'pre_order',
          basePricePerKg: farmerData.price,
          availableQuantityKg: farmerData.capacity,
          minOrderQtyKg: farmerData.minOrder,
          unit: farmerData.unit,
          iconEmoji: farmerData.icon,
        },
        transaction: t,
      });

      // Seed verified review for Pak Asep
      if (farmerData.id === 1) {
        const [dummyOrder] = await Order.findOrCreate({
          where: { orderNumber: 'HB-2026-081' },
          defaults: {
            orderNumber: 'HB-2026-081',
            farmerId: farmerProfile.id,
            umkmId: umkmProfile.id,
            harvestListingId: listing.id,
            quantity: 40,
            unit: 'kg',
            listingPricePerUnit: 35000,
            currentOfferedPrice: 33000,
            agreedPricePerUnit: 33000,
            totalAgreedAmount: 1320000,
            negotiationStatus: 'completed',
            lastOfferedBy: 'petani',
            deliveryMethod: 'pickup',
            paymentMethod: 'cod_cash',
            agreedAt: new Date('2026-10-18T07:00:00Z'),
            completedAt: new Date('2026-10-18T09:00:00Z'),
          },
          transaction: t,
        });

        await Review.findOrCreate({
          where: { orderId: dummyOrder.id },
          defaults: {
            orderId: dummyOrder.id,
            farmerId: farmerProfile.id,
            umkmId: umkmProfile.id,
            rating: 5.0,
            freshnessScore: 4.9,
            accuracyScore: 4.8,
            onTimeScore: 5.0,
            comment: mockReviews[0].comment,
            reviewPhotos: mockReviews[0].reviewPhotos,
            farmerReply: mockReviews[0].farmerReply,
          },
          transaction: t,
        });
      }
    }

    await t.commit();
    console.log('🎉 Seeder completed successfully! Initial data ready for HarvestIn.');
  } catch (error) {
    await t.rollback();
    console.error('❌ Seeder failed:', error);
    throw error;
  } finally {
    if (require.main === module) {
      await sequelize.close();
    }
  }
}

if (require.main === module) {
  runSeeder();
}

module.exports = { runSeeder };
