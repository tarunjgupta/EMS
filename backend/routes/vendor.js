const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { isVendor } = require('../middleware/auth');
const vendorController = require('../controllers/vendorController');

// Multer config for image upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'))
});
const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) cb(null, true);
        else cb(new Error('Only image files allowed'), false);
    },
    limits: { fileSize: 5 * 1024 * 1024 }
});

router.get('/products', isVendor, vendorController.getMyProducts);
router.post('/products', isVendor, upload.single('image'), vendorController.addProduct);
router.put('/products/:id', isVendor, upload.single('image'), vendorController.updateProduct);
router.delete('/products/:id', isVendor, vendorController.deleteProduct);

router.get('/requests', isVendor, vendorController.getRequests);
router.put('/orders/:id/status', isVendor, vendorController.updateOrderStatus);
router.get('/transactions', isVendor, vendorController.getTransactions);

module.exports = router;
