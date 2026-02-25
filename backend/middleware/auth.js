// Authentication & Role-Based Access Middleware

function isAuthenticated(req, res, next) {
    if (req.session && req.session.user) {
        return next();
    }
    return res.status(401).json({ message: 'Unauthorized. Please log in.' });
}

function isAdmin(req, res, next) {
    if (req.session && req.session.user && req.session.user.role === 'admin') {
        return next();
    }
    return res.status(403).json({ message: 'Access denied. Admin only.' });
}

function isVendor(req, res, next) {
    if (req.session && req.session.user && req.session.user.role === 'vendor') {
        return next();
    }
    return res.status(403).json({ message: 'Access denied. Vendor only.' });
}

function isUser(req, res, next) {
    if (req.session && req.session.user && req.session.user.role === 'user') {
        return next();
    }
    return res.status(403).json({ message: 'Access denied. User only.' });
}

module.exports = { isAuthenticated, isAdmin, isVendor, isUser };
