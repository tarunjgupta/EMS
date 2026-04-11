const db = require('../config/db');

// Get all vendors with category filter
exports.getVendors = async (req, res) => {
    try {
        const { category_id } = req.query;
        let query = `SELECT v.id, v.name, v.email, v.contact_details, c.name as category_name 
                 FROM vendors v LEFT JOIN categories c ON v.category_id = c.id`;
        let params = [];
        if (category_id) {
            query += ' WHERE v.category_id = $1';
            params.push(category_id);
        }
        query += ' ORDER BY v.name';
        const { rows } = await db.query(query, params);
        res.json(rows);
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// Get products by vendor
exports.getProductsByVendor = async (req, res) => {
    try {
        const { vendor_id } = req.params;
        const { rows } = await db.query(
            "SELECT * FROM products WHERE vendor_id = $1 AND status = 'Available' ORDER BY created_at DESC",
            [vendor_id]
        );
        res.json(rows);
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// Get categories
exports.getCategories = async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM categories ORDER BY name');
        res.json(rows);
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// --- Cart ---
exports.getCart = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { rows } = await db.query(`
      SELECT c.*, p.name as product_name, p.price as unit_price, p.image_path, p.vendor_id, v.name as vendor_name
      FROM cart c
      JOIN products p ON c.product_id = p.id
      JOIN vendors v ON p.vendor_id = v.id
      WHERE c.user_id = $1
      ORDER BY c.created_at DESC
    `, [userId]);
        res.json(rows);
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

exports.addToCart = async (req, res) => {
    let client;
    try {
        client = await db.pool.connect();
        const userId = req.session.user.id;
        const { product_id, quantity } = req.body;
        if (!product_id) return res.status(400).json({ message: 'Product ID required' });
        const qty = Number(quantity) || 1;
        if (qty <= 0) return res.status(400).json({ message: 'Quantity must be greater than 0' });

        await client.query('BEGIN');

        // Get product price
        const { rows: product } = await client.query(
            "SELECT id, price FROM products WHERE id = $1 AND status = 'Available'",
            [product_id]
        );
        if (product.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ message: 'Product not found' });
        }
        const unitPrice = Number(product[0].price);

        // Merge any existing rows so this stays safe even if the DB is missing the UNIQUE(user_id, product_id) constraint.
        const { rows: existingItems } = await client.query(
            `SELECT id, quantity
             FROM cart
             WHERE user_id = $1 AND product_id = $2
             ORDER BY created_at ASC, id ASC
             FOR UPDATE`,
            [userId, product_id]
        );

        if (existingItems.length > 0) {
            const primaryItemId = existingItems[0].id;
            const existingQuantity = existingItems.reduce((sum, item) => sum + Number(item.quantity), 0);
            const newQuantity = existingQuantity + qty;
            const total_price = unitPrice * newQuantity;

            await client.query(
                'UPDATE cart SET quantity = $1, total_price = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
                [newQuantity, total_price, primaryItemId]
            );

            if (existingItems.length > 1) {
                const duplicateIds = existingItems.slice(1).map(item => item.id);
                await client.query('DELETE FROM cart WHERE id = ANY($1::int[])', [duplicateIds]);
            }
        } else {
            const total_price = unitPrice * qty;
            await client.query(
                `INSERT INTO cart (user_id, product_id, quantity, total_price)
                 VALUES ($1, $2, $3, $4)`,
                [userId, product_id, qty, total_price]
            );
        }

        await client.query('COMMIT');
        res.status(201).json({ message: 'Added to cart' });
    } catch (err) {
        try {
            if (client) await client.query('ROLLBACK');
        } catch (_) { }
        res.status(500).json({ message: 'Server error', error: err.message });
    } finally {
        if (client) client.release();
    }
};

exports.updateCartQuantity = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { id } = req.params;
        const { quantity } = req.body;
        const { rows: cartItem } = await db.query('SELECT c.*, p.price FROM cart c JOIN products p ON c.product_id = p.id WHERE c.id = $1 AND c.user_id = $2', [id, userId]);
        if (cartItem.length === 0) return res.status(404).json({ message: 'Cart item not found' });
        const total_price = cartItem[0].price * quantity;
        await db.query('UPDATE cart SET quantity = $1, total_price = $2 WHERE id = $3', [quantity, total_price, id]);
        res.json({ message: 'Quantity updated' });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

exports.removeFromCart = async (req, res) => {
    try {
        const userId = req.session.user.id;
        await db.query('DELETE FROM cart WHERE id = $1 AND user_id = $2', [req.params.id, userId]);
        res.json({ message: 'Removed from cart' });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

exports.clearCart = async (req, res) => {
    try {
        const userId = req.session.user.id;
        await db.query('DELETE FROM cart WHERE user_id = $1', [userId]);
        res.json({ message: 'Cart cleared' });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// --- Checkout & Orders ---
exports.checkout = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { address, city, state, pin_code, phone, payment_method } = req.body;
        // Validation
        if (!address || !city || !state || !pin_code || !phone || !payment_method) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        if (!/^\d{6}$/.test(pin_code)) return res.status(400).json({ message: 'Pin code must be 6 digits' });
        if (!/^\d{10}$/.test(phone)) return res.status(400).json({ message: 'Phone must be 10 digits' });

        // Get cart items
        const { rows: cartItems } = await db.query(`
      SELECT c.*, p.vendor_id, p.price
      FROM cart c JOIN products p ON c.product_id = p.id
      WHERE c.user_id = $1
    `, [userId]);
        if (cartItems.length === 0) return res.status(400).json({ message: 'Cart is empty' });

        // Group by vendor
        const vendorGroups = {};
        cartItems.forEach(item => {
            if (!vendorGroups[item.vendor_id]) vendorGroups[item.vendor_id] = [];
            vendorGroups[item.vendor_id].push(item);
        });

        const orderIds = [];
        let grandTotal = 0;
        for (const [vendorId, items] of Object.entries(vendorGroups)) {
            const totalAmount = items.reduce((sum, item) => sum + Number(item.total_price), 0);
            grandTotal += totalAmount;
            const { rows: orderRows } = await db.query(
                `INSERT INTO orders (user_id, vendor_id, total_amount, order_status, address, city, state, pin_code, phone, payment_method)
         VALUES ($1, $2, $3, 'Received', $4, $5, $6, $7, $8, $9) RETURNING id`,
                [userId, vendorId, totalAmount, address, city, state, pin_code, phone, payment_method]
            );
            const orderId = orderRows[0].id;
            orderIds.push(orderId);

            // Insert order line-items
            for (const item of items) {
                await db.query(
                    `INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price)
                     VALUES ($1, $2, $3, $4, $5)`,
                    [orderId, item.product_id, item.quantity, item.price, item.total_price]
                );
            }

            // Create transaction with amount
            await db.query(
                "INSERT INTO transactions (order_id, amount, payment_status, payment_method) VALUES ($1, $2, 'Completed', $3)",
                [orderId, totalAmount, payment_method]
            );
        }

        // Clear cart
        await db.query('DELETE FROM cart WHERE user_id = $1', [userId]);
        res.status(201).json({ message: 'Order placed successfully', orderIds, grandTotal });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// Get user's orders
exports.getOrders = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { rows } = await db.query(`
      SELECT o.*, v.name as vendor_name
      FROM orders o
      JOIN vendors v ON o.vendor_id = v.id
      WHERE o.user_id = $1
      ORDER BY o.created_at DESC
    `, [userId]);
        res.json(rows);
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// --- Guest List ---
exports.getGuestList = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { rows } = await db.query('SELECT * FROM guest_list WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
        res.json(rows);
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

exports.addGuest = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { guest_name, guest_contact } = req.body;
        if (!guest_name || !guest_contact) return res.status(400).json({ message: 'Guest name and contact required' });
        const { rows } = await db.query(
            'INSERT INTO guest_list (user_id, guest_name, guest_contact) VALUES ($1, $2, $3) RETURNING id',
            [userId, guest_name, guest_contact]
        );
        res.status(201).json({ message: 'Guest added', id: rows[0].id });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

exports.deleteGuest = async (req, res) => {
    try {
        const userId = req.session.user.id;
        await db.query('DELETE FROM guest_list WHERE id = $1 AND user_id = $2', [req.params.id, userId]);
        res.json({ message: 'Guest removed' });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};
