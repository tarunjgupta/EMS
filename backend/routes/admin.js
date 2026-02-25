const express = require('express');
const router = express.Router();
const { isAdmin } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

// Vendors
router.get('/vendors', isAdmin, adminController.getVendors);
router.post('/vendors', isAdmin, adminController.addVendor);
router.put('/vendors/:id', isAdmin, adminController.updateVendor);
router.delete('/vendors/:id', isAdmin, adminController.deleteVendor);

// Users
router.get('/users', isAdmin, adminController.getUsers);
router.post('/users', isAdmin, adminController.addUser);
router.put('/users/:id', isAdmin, adminController.updateUser);
router.delete('/users/:id', isAdmin, adminController.deleteUser);

// Memberships
router.get('/memberships', isAdmin, adminController.getMemberships);
router.post('/memberships', isAdmin, adminController.addMembership);
router.put('/memberships', isAdmin, adminController.updateMembership);

// Categories
router.get('/categories', isAdmin, adminController.getCategories);

// Reports & Transactions
router.get('/reports', isAdmin, adminController.getReports);
router.get('/transactions', isAdmin, adminController.getTransactions);

module.exports = router;
