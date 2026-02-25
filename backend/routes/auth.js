const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/admin/login', authController.adminLogin);
router.post('/vendor/login', authController.vendorLogin);
router.post('/vendor/signup', authController.vendorSignup);
router.post('/user/login', authController.userLogin);
router.post('/user/signup', authController.userSignup);
router.post('/logout', authController.logout);
router.get('/session', authController.checkSession);

module.exports = router;
