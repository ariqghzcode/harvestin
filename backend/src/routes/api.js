const express = require('express');
const router = express.Router();

const { getNearbyFarmers, getFarmerById } = require('../controllers/farmerController');
const { createBid, counterOffer, acceptDeal, getOrderById } = require('../controllers/orderController');
const { getFarmerReviews, createReview, replyReview } = require('../controllers/reviewController');
const { uploadMultiple } = require('../middlewares/upload');

// Farmer Proximity & Discovery Routes
router.get('/farmers/nearby', getNearbyFarmers);
router.get('/farmers/:id', getFarmerById);

// Order & inDrive Negotiation Routes
router.post('/orders/bid', createBid);
router.post('/orders/:id/counter', counterOffer);
router.post('/orders/:id/accept-deal', acceptDeal);
router.get('/orders/:id', getOrderById);

// Verified Reviews & Multi-Criteria Rating Routes
router.get('/reviews/farmer/:farmerId', getFarmerReviews);
router.post('/reviews', uploadMultiple('photos', 5), createReview);
router.patch('/reviews/:id/reply', replyReview);

module.exports = router;
