const db = require('../config/db');
const path = require('path');

// Get vendor's products
exports.getMyProducts = async (req, res) => {
    try {
        const vendorId = req.session.user.id;
        const { rows } = await db.query('SELECT * FROM products WHERE vendor_id = $1 ORDER BY created_at DESC', [vendorId]);
        res.json(rows);
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// Add product
exports.addProduct = async (req, res) => {
    try {
        const vendorId = req.session.user.id;
        const { name, price } = req.body;
        if (!name || !price) return res.status(400).json({ message: 'Product name and price required' });
        if (isNaN(price) || Number(price) <= 0) return res.status(400).json({ message: 'Price must be a positive number' });
        const image_path = req.file ? `/uploads/${req.file.filename}` : null;
        if (!image_path) return res.status(400).json({ message: 'Product image is required' });
        const { rows } = await db.query(
            'INSERT INTO products (vendor_id, name, price, image_path) VALUES ($1, $2, $3, $4) RETURNING id',
            [vendorId, name, price, image_path]
        );
        res.status(201).json({ message: 'Product added', id: rows[0].id });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// Update product
exports.updateProduct = async (req, res) => {
    try {
        const vendorId = req.session.user.id;
        const { id } = req.params;
        const { name, price, status } = req.body;
        // Verify ownership
        const { rows: prod } = await db.query('SELECT * FROM products WHERE id = $1 AND vendor_id = $2', [id, vendorId]);
        if (prod.length === 0) return res.status(404).json({ message: 'Product not found' });
        const image_path = req.file ? `/uploads/${req.file.filename}` : prod[0].image_path;
        await db.query(
            'UPDATE products SET name = $1, price = $2, image_path = $3, status = $4 WHERE id = $5 AND vendor_id = $6',
            [name || prod[0].name, price || prod[0].price, image_path, status || prod[0].status, id, vendorId]
        );
        res.json({ message: 'Product updated' });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// Delete product
exports.deleteProduct = async (req, res) => {
    try {
        const vendorId = req.session.user.id;
        const { rows: prod } = await db.query('SELECT * FROM products WHERE id = $1 AND vendor_id = $2', [req.params.id, vendorId]);
        if (prod.length === 0) return res.status(404).json({ message: 'Product not found' });
        await db.query('DELETE FROM products WHERE id = $1 AND vendor_id = $2', [req.params.id, vendorId]);
        res.json({ message: 'Product deleted' });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// Get incoming orders/requests for vendor
exports.getRequests = async (req, res) => {
    try {
        const vendorId = req.session.user.id;
        const { rows } = await db.query(`
      SELECT o.*, u.name as user_name, u.email as user_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.vendor_id = $1
      ORDER BY o.created_at DESC
    `, [vendorId]);
        res.json(rows);
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// Update order status
exports.updateOrderStatus = async (req, res) => {
    try {
        const vendorId = req.session.user.id;
        const { id } = req.params;
        const { order_status } = req.body;
        const validStatuses = ['Received', 'Ready for Shipping', 'Out For Delivery'];
        if (!validStatuses.includes(order_status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }
        const { rows: order } = await db.query('SELECT * FROM orders WHERE id = $1 AND vendor_id = $2', [id, vendorId]);
        if (order.length === 0) return res.status(404).json({ message: 'Order not found' });
        await db.query('UPDATE orders SET order_status = $1 WHERE id = $2', [order_status, id]);
        res.json({ message: 'Order status updated' });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// Vendor transactions
exports.getTransactions = async (req, res) => {
    try {
        const vendorId = req.session.user.id;
        const { rows } = await db.query(`
      SELECT t.*, o.total_amount, o.order_status, u.name as user_name
      FROM transactions t
      JOIN orders o ON t.order_id = o.id
      JOIN users u ON o.user_id = u.id
      WHERE o.vendor_id = $1
      ORDER BY t.transaction_date DESC
    `, [vendorId]);
        res.json(rows);
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};
