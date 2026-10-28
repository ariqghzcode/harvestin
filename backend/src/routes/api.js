const express = require('express');
const router = express.Router();

const { register, login, getMe, getCurrentUmkm } = require('../controllers/authController');
const { getNearbyFarmers, getFarmerById } = require('../controllers/farmerController');
const { createBid, counterOffer, acceptDeal, getOrderById, getOrders } = require('../controllers/orderController');
const { getFarmerReviews, createReview, replyReview } = require('../controllers/reviewController');
const { uploadMultiple } = require('../middlewares/upload');
const { authenticateJWT, optionalAuth, requireRole } = require('../middlewares/auth');

// Auth & RBAC Routes
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/me', authenticateJWT, getMe);
router.get('/umkm/current', optionalAuth, getCurrentUmkm);

// Farmer Proximity & Discovery Routes
router.get('/farmers/nearby', getNearbyFarmers);
router.get('/farmers/:id', getFarmerById);

// Order & inDrive Negotiation Routes
router.get('/orders', optionalAuth, getOrders);
router.post('/orders/bid', optionalAuth, createBid);
router.post('/orders/:id/counter', optionalAuth, counterOffer);
router.post('/orders/:id/accept-deal', optionalAuth, acceptDeal);
router.get('/orders/:id', getOrderById);

// Verified Reviews & Multi-Criteria Rating Routes
router.get('/reviews/farmer/:farmerId', getFarmerReviews);
router.post('/reviews', optionalAuth, uploadMultiple('photos', 5), createReview);
router.patch('/reviews/:id/reply', optionalAuth, replyReview);

module.exports = router;
