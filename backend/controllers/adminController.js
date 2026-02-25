const bcrypt = require('bcrypt');
const db = require('../config/db');

// --- Vendor Management ---
exports.getVendors = async (req, res) => {
    try {
        const { rows } = await db.query(`
      SELECT v.*, c.name as category_name, m.membership_number 
      FROM vendors v 
      LEFT JOIN categories c ON v.category_id = c.id 
      LEFT JOIN memberships m ON v.membership_id = m.id
      ORDER BY v.created_at DESC
    `);
        res.json(rows);
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

exports.addVendor = async (req, res) => {
    try {
        const { name, email, password, category_id, contact_details } = req.body;
        if (!name || !email || !password) return res.status(400).json({ message: 'Name, email, and password required' });
        const { rows: existing } = await db.query('SELECT id FROM vendors WHERE email = $1', [email]);
        if (existing.length > 0) return res.status(409).json({ message: 'Email already exists' });
        const hashedPassword = await bcrypt.hash(password, 10);
        const { rows } = await db.query(
            'INSERT INTO vendors (name, email, password, category_id, contact_details) VALUES ($1, $2, $3, $4, $5) RETURNING id',
            [name, email, hashedPassword, category_id || null, contact_details || null]
        );
        res.status(201).json({ message: 'Vendor added', id: rows[0].id });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

exports.updateVendor = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, category_id, contact_details } = req.body;
        await db.query(
            'UPDATE vendors SET name = $1, email = $2, category_id = $3, contact_details = $4 WHERE id = $5',
            [name, email, category_id || null, contact_details || null, id]
        );
        res.json({ message: 'Vendor updated' });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

exports.deleteVendor = async (req, res) => {
    try {
        await db.query('DELETE FROM vendors WHERE id = $1', [req.params.id]);
        res.json({ message: 'Vendor deleted' });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// --- User Management ---
exports.getUsers = async (req, res) => {
    try {
        const { rows } = await db.query('SELECT id, name, email, created_at FROM users ORDER BY created_at DESC');
        res.json(rows);
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

exports.addUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) return res.status(400).json({ message: 'Name, email, and password required' });
        const { rows: existing } = await db.query('SELECT id FROM users WHERE email = $1', [email]);
        if (existing.length > 0) return res.status(409).json({ message: 'Email already exists' });
        const hashedPassword = await bcrypt.hash(password, 10);
        const { rows } = await db.query('INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id', [name, email, hashedPassword]);
        res.status(201).json({ message: 'User added', id: rows[0].id });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email } = req.body;
        await db.query('UPDATE users SET name = $1, email = $2 WHERE id = $3', [name, email, id]);
        res.json({ message: 'User updated' });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

exports.deleteUser = async (req, res) => {
    try {
        await db.query('DELETE FROM users WHERE id = $1', [req.params.id]);
        res.json({ message: 'User deleted' });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// --- Membership Management ---
exports.getMemberships = async (req, res) => {
    try {
        const { rows } = await db.query(`
      SELECT m.*, v.name as vendor_name 
      FROM memberships m 
      LEFT JOIN vendors v ON m.vendor_id = v.id
      ORDER BY m.created_at DESC
    `);
        res.json(rows);
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

exports.addMembership = async (req, res) => {
    try {
        const { membership_number, vendor_id, duration } = req.body;
        if (!membership_number || !vendor_id) return res.status(400).json({ message: 'Membership number and vendor required' });
        const dur = duration || '6 months';
        const start_date = new Date();
        let end_date = new Date();
        if (dur === '1 year') end_date.setFullYear(end_date.getFullYear() + 1);
        else if (dur === '2 years') end_date.setFullYear(end_date.getFullYear() + 2);
        else end_date.setMonth(end_date.getMonth() + 6);

        const { rows } = await db.query(
            'INSERT INTO memberships (membership_number, vendor_id, duration, start_date, end_date) VALUES ($1, $2, $3, $4, $5) RETURNING id',
            [membership_number, vendor_id, dur, start_date, end_date]
        );
        // Link membership to vendor
        await db.query('UPDATE vendors SET membership_id = $1 WHERE id = $2', [rows[0].id, vendor_id]);
        res.status(201).json({ message: 'Membership added', id: rows[0].id });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

exports.updateMembership = async (req, res) => {
    try {
        const { membership_number, duration } = req.body;
        if (!membership_number) return res.status(400).json({ message: 'Membership number required' });
        const { rows } = await db.query('SELECT * FROM memberships WHERE membership_number = $1', [membership_number]);
        if (rows.length === 0) return res.status(404).json({ message: 'Membership not found' });
        const membership = rows[0];
        const dur = duration || '6 months';
        let end_date = new Date(membership.end_date);
        if (dur === '1 year') end_date.setFullYear(end_date.getFullYear() + 1);
        else if (dur === '2 years') end_date.setFullYear(end_date.getFullYear() + 2);
        else end_date.setMonth(end_date.getMonth() + 6);

        await db.query('UPDATE memberships SET duration = $1, end_date = $2 WHERE id = $3', [dur, end_date, membership.id]);
        res.json({ message: 'Membership updated' });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// --- Categories ---
exports.getCategories = async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM categories ORDER BY name');
        res.json(rows);
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// --- Reports ---
exports.getReports = async (req, res) => {
    try {
        const { rows: totalOrders } = await db.query('SELECT COUNT(*) as count FROM orders');
        const { rows: totalRevenue } = await db.query('SELECT COALESCE(SUM(total_amount), 0) as total FROM orders');
        const { rows: totalVendors } = await db.query('SELECT COUNT(*) as count FROM vendors');
        const { rows: totalUsers } = await db.query('SELECT COUNT(*) as count FROM users');
        const { rows: recentOrders } = await db.query(`
      SELECT o.*, u.name as user_name, v.name as vendor_name 
      FROM orders o 
      JOIN users u ON o.user_id = u.id 
      JOIN vendors v ON o.vendor_id = v.id 
      ORDER BY o.created_at DESC LIMIT 10
    `);
        res.json({
            totalOrders: totalOrders[0].count,
            totalRevenue: totalRevenue[0].total,
            totalVendors: totalVendors[0].count,
            totalUsers: totalUsers[0].count,
            recentOrders
        });
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};

// --- Transactions ---
exports.getTransactions = async (req, res) => {
    try {
        const { rows } = await db.query(`
      SELECT t.*, o.total_amount, o.order_status, u.name as user_name, v.name as vendor_name
      FROM transactions t
      JOIN orders o ON t.order_id = o.id
      JOIN users u ON o.user_id = u.id
      JOIN vendors v ON o.vendor_id = v.id
      ORDER BY t.transaction_date DESC
    `);
        res.json(rows);
    } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};
