const { sequelize } = require('../config/database');

const UserModel = require('./User');
const FarmerProfileModel = require('./FarmerProfile');
const UmkmProfileModel = require('./UmkmProfile');
const CategoryModel = require('./Category');
const HarvestListingModel = require('./HarvestListing');
const OrderModel = require('./Order');
const ReviewModel = require('./Review');

// Initialize Models
const User = UserModel(sequelize);
const FarmerProfile = FarmerProfileModel(sequelize);
const UmkmProfile = UmkmProfileModel(sequelize);
const Category = CategoryModel(sequelize);
const HarvestListing = HarvestListingModel(sequelize);
const Order = OrderModel(sequelize);
const Review = ReviewModel(sequelize);

// Associations
// User & Profiles
User.hasOne(FarmerProfile, { foreignKey: 'userId', as: 'farmerProfile', onDelete: 'CASCADE' });
FarmerProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(UmkmProfile, { foreignKey: 'userId', as: 'umkmProfile', onDelete: 'CASCADE' });
UmkmProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Farmer & Listings
FarmerProfile.hasMany(HarvestListing, { foreignKey: 'farmerId', as: 'listings', onDelete: 'CASCADE' });
HarvestListing.belongsTo(FarmerProfile, { foreignKey: 'farmerId', as: 'farmer' });

// Category & Listings
Category.hasMany(HarvestListing, { foreignKey: 'categoryId', as: 'listings' });
HarvestListing.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

// Orders Associations
FarmerProfile.hasMany(Order, { foreignKey: 'farmerId', as: 'receivedOrders' });
Order.belongsTo(FarmerProfile, { foreignKey: 'farmerId', as: 'farmer' });

UmkmProfile.hasMany(Order, { foreignKey: 'umkmId', as: 'placedOrders' });
Order.belongsTo(UmkmProfile, { foreignKey: 'umkmId', as: 'umkm' });

HarvestListing.hasMany(Order, { foreignKey: 'harvestListingId', as: 'orders' });
Order.belongsTo(HarvestListing, { foreignKey: 'harvestListingId', as: 'listing' });

// Review Associations
Order.hasOne(Review, { foreignKey: 'orderId', as: 'review' });
Review.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

FarmerProfile.hasMany(Review, { foreignKey: 'farmerId', as: 'reviews' });
Review.belongsTo(FarmerProfile, { foreignKey: 'farmerId', as: 'farmer' });

UmkmProfile.hasMany(Review, { foreignKey: 'umkmId', as: 'givenReviews' });
Review.belongsTo(UmkmProfile, { foreignKey: 'umkmId', as: 'umkm' });

module.exports = {
  sequelize,
  User,
  FarmerProfile,
  UmkmProfile,
  Category,
  HarvestListing,
  Order,
  Review,
};
