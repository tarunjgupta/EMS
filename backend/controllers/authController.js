const bcrypt = require('bcrypt');
const db = require('../config/db');

// Admin Login
exports.adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
        const { rows } = await db.query('SELECT * FROM admins WHERE email = $1', [email]);
        if (rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
        const admin = rows[0];
        const match = await bcrypt.compare(password, admin.password);
        if (!match) return res.status(401).json({ message: 'Invalid credentials' });
        req.session.user = { id: admin.id, name: admin.name, email: admin.email, role: 'admin' };
        res.json({ message: 'Login successful', user: req.session.user });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Vendor Login
exports.vendorLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
        const { rows } = await db.query('SELECT * FROM vendors WHERE email = $1', [email]);
        if (rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
        const vendor = rows[0];
        const match = await bcrypt.compare(password, vendor.password);
        if (!match) return res.status(401).json({ message: 'Invalid credentials' });
        req.session.user = { id: vendor.id, name: vendor.name, email: vendor.email, role: 'vendor' };
        res.json({ message: 'Login successful', user: req.session.user });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Vendor Signup
exports.vendorSignup = async (req, res) => {
    try {
        const { name, email, password, category_id, contact_details } = req.body;
        if (!name || !email || !password) return res.status(400).json({ message: 'Name, email, and password are required' });
        const { rows: existing } = await db.query('SELECT id FROM vendors WHERE email = $1', [email]);
        if (existing.length > 0) return res.status(409).json({ message: 'Email already exists' });
        const hashedPassword = await bcrypt.hash(password, 10);
        const { rows } = await db.query(
            'INSERT INTO vendors (name, email, password, category_id, contact_details) VALUES ($1, $2, $3, $4, $5) RETURNING id',
            [name, email, hashedPassword, category_id || null, contact_details || null]
        );
        res.status(201).json({ message: 'Vendor registered successfully', id: rows[0].id });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// User Login
exports.userLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
        const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
        const user = rows[0];
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ message: 'Invalid credentials' });
        req.session.user = { id: user.id, name: user.name, email: user.email, role: 'user' };
        res.json({ message: 'Login successful', user: req.session.user });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// User Signup
exports.userSignup = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) return res.status(400).json({ message: 'Name, email, and password are required' });
        const { rows: existing } = await db.query('SELECT id FROM users WHERE email = $1', [email]);
        if (existing.length > 0) return res.status(409).json({ message: 'Email already exists' });
        const hashedPassword = await bcrypt.hash(password, 10);
        const { rows } = await db.query('INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id', [name, email, hashedPassword]);
        res.status(201).json({ message: 'User registered successfully', id: rows[0].id });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Logout
exports.logout = (req, res) => {
    req.session.destroy(err => {
        if (err) return res.status(500).json({ message: 'Logout failed' });
        res.clearCookie('connect.sid');
        res.json({ message: 'Logged out successfully' });
    });
};

// Check session
exports.checkSession = (req, res) => {
    if (req.session && req.session.user) {
        return res.json({ loggedIn: true, user: req.session.user });
    }
    res.json({ loggedIn: false });
};
