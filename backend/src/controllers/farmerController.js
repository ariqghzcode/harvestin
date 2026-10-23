const { Sequelize, Op } = require('sequelize');
const { FarmerProfile, User, HarvestListing, Category } = require('../models');
const { mockFarmers, mockUmkm } = require('../data/mockData');
const { getHasPostgis } = require('../config/database');

// Calculate Haversine distance in KM (helper for JS/memory operations)
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

async function getNearbyFarmers(req, res) {
  try {
    const {
      lat = mockUmkm.latitude,
      lng = mockUmkm.longitude,
      radius_km = 20,
      season_type,
      category,
    } = req.query;

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const radiusNum = parseFloat(radius_km);

    // Validation: latitude and longitude must be valid numbers
    if (isNaN(latitude) || isNaN(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_COORDINATES',
          message: 'Titik koordinat lat (-90 s.d. 90) dan lng (-180 s.d. 180) tidak valid',
        },
      });
    }

    if (isNaN(radiusNum) || radiusNum <= 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_RADIUS',
          message: 'Parameter radius_km harus berupa angka positif',
        },
      });
    }

    try {
      const isPostgis = getHasPostgis();

      let distanceAttr;
      let whereSpatial;

      if (isPostgis) {
        // PostGIS ST_Distance & ST_DWithin
        distanceAttr = [
          Sequelize.literal(
            `ST_Distance(location::geography, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography) / 1000`
          ),
          'distance_km',
        ];
        whereSpatial = Sequelize.where(
          Sequelize.fn(
            'ST_DWithin',
            Sequelize.literal('location::geography'),
            Sequelize.literal(`ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography`),
            radiusNum * 1000
          ),
          true
        );
      } else {
        // Native PostgreSQL Haversine Distance Formula
        const haversineSql = `(6371 * acos(least(1.0, greatest(-1.0, cos(radians(${latitude})) * cos(radians("FarmerProfile"."latitude")) * cos(radians("FarmerProfile"."longitude") - radians(${longitude})) + sin(radians(${latitude})) * sin(radians("FarmerProfile"."latitude"))))))`;
        distanceAttr = [Sequelize.literal(haversineSql), 'distance_km'];
        whereSpatial = Sequelize.where(Sequelize.literal(haversineSql), '<=', radiusNum);
      }

      const dbFarmers = await FarmerProfile.findAll({
        attributes: {
          include: [distanceAttr],
        },
        where: whereSpatial,
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['name', 'phoneNumber', 'avatarUrl'],
          },
          {
            model: HarvestListing,
            as: 'listings',
            where: {
              ...(season_type && season_type !== 'all' ? { seasonType: season_type } : {}),
            },
            include: [
              {
                model: Category,
                as: 'category',
                where: {
                  ...(category && category !== 'all' ? { slug: category } : {}),
                },
                required: Boolean(category && category !== 'all'),
              },
            ],
            required: Boolean((season_type && season_type !== 'all') || (category && category !== 'all')),
          },
        ],
        order: [[Sequelize.col('distance_km'), 'ASC']],
        limit: 50,
        subQuery: false,
      });

      if (dbFarmers && dbFarmers.length > 0) {
        // Normalize output so frontend and tests receive clean structure
        const formatted = dbFarmers.map((f) => {
          const raw = f.toJSON();
          const distKm = raw.distance_km ? Math.round(parseFloat(raw.distance_km) * 10) / 10 : 0;
          const firstListing = raw.listings && raw.listings[0];
          return {
            id: raw.id,
            name: raw.user?.name || raw.farmName,
            group: raw.poktanName,
            address: raw.address,
            lat: parseFloat(raw.latitude),
            lng: parseFloat(raw.longitude),
            commodity: firstListing?.commodityName || 'Hasil Bumi',
            icon: firstListing?.iconEmoji || '🌿',
            price: firstListing ? parseFloat(firstListing.basePricePerKg) : 0,
            unit: firstListing?.unit || 'kg',
            status: firstListing?.harvestStatus === 'ready_stock' ? 'ready' : 'preorder',
            season: firstListing?.seasonType || 'regular',
            category: firstListing?.category?.slug || 'rempah',
            distance: `${distKm} km`,
            distanceKm: distKm,
            capacity: firstListing ? parseFloat(firstListing.availableQuantityKg) : 0,
            minOrder: firstListing ? parseFloat(firstListing.minOrderQtyKg) : 1,
            rating: parseFloat(raw.ratingAverage) || 4.9,
            reviewCount: raw.totalReviews || 0,
            badgeText: `${distKm} km • ${firstListing?.harvestStatus === 'ready_stock' ? 'Ready Stock' : 'Panen Musiman'}`,
            listings: raw.listings,
          };
        });

        return res.status(200).json({
          success: true,
          count: formatted.length,
          data: formatted,
        });
      }
    } catch (dbError) {
      console.warn('[FARMER CTRL] Database query fallback:', dbError.message);
    }

    // Fallback: Filter mockFarmers
    const filtered = mockFarmers
      .map((f) => {
        const calculatedDistance = haversineDistance(latitude, longitude, f.lat, f.lng);
        return {
          ...f,
          distanceKm: calculatedDistance,
          distance: `${calculatedDistance} km`,
        };
      })
      .filter((f) => {
        const matchRadius = f.distanceKm <= radiusNum;
        const matchSeason = !season_type || season_type === 'all' || f.season === season_type;
        const matchCat = !category || category === 'all' || f.category === category;
        return matchRadius && matchSeason && matchCat;
      });

    return res.status(200).json({
      success: true,
      count: filtered.length,
      data: filtered,
    });
  } catch (error) {
    console.error('Error in getNearbyFarmers:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SPATIAL_QUERY_FAILED',
        message: 'Gagal mencari petani di sekitar koordinat',
      },
    });
  }
}

async function getFarmerById(req, res) {
  const { id } = req.params;

  try {
    const farmer = await FarmerProfile.findByPk(id, {
      include: [
        { model: User, as: 'user', attributes: ['name', 'phoneNumber', 'avatarUrl'] },
        { model: HarvestListing, as: 'listings', include: [{ model: Category, as: 'category' }] },
      ],
    });

    if (farmer) {
      return res.status(200).json({ success: true, data: farmer });
    }
  } catch (error) {
    console.warn('[FARMER CTRL] Mock fallback for getFarmerById');
  }

  const mock = mockFarmers.find((f) => f.id.toString() === id.toString()) || mockFarmers[0];
  return res.status(200).json({ success: true, data: mock });
}

module.exports = {
  getNearbyFarmers,
  getFarmerById,
};
