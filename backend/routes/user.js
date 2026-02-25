const express = require('express');
const router = express.Router();
const { isUser } = require('../middleware/auth');
const userController = require('../controllers/userController');

// Vendors & products browsing
router.get('/vendors', isUser, userController.getVendors);
router.get('/vendors/:vendor_id/products', isUser, userController.getProductsByVendor);
router.get('/categories', isUser, userController.getCategories);

// Cart
router.get('/cart', isUser, userController.getCart);
router.post('/cart', isUser, userController.addToCart);
router.put('/cart/:id', isUser, userController.updateCartQuantity);
router.delete('/cart/:id', isUser, userController.removeFromCart);
router.delete('/cart', isUser, userController.clearCart);

// Checkout & Orders
router.post('/checkout', isUser, userController.checkout);
router.get('/orders', isUser, userController.getOrders);

// Guest List
router.get('/guests', isUser, userController.getGuestList);
router.post('/guests', isUser, userController.addGuest);
router.delete('/guests/:id', isUser, userController.deleteGuest);

module.exports = router;
