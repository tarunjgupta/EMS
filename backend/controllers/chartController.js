const db = require('../config/db');

exports.getChartData = async (req, res) => {
  try {
    // Orders per month (last 6 months)
    const { rows: ordersByMonth } = await db.query(`
      SELECT TO_CHAR(created_at, 'YYYY-MM') as month, COUNT(*) as count 
      FROM orders 
      GROUP BY month 
      ORDER BY month DESC 
      LIMIT 6
    `);

    // Revenue per month
    const { rows: revenueByMonth } = await db.query(`
      SELECT TO_CHAR(created_at, 'YYYY-MM') as month, COALESCE(SUM(total_amount), 0) as total 
      FROM orders 
      GROUP BY month 
      ORDER BY month DESC 
      LIMIT 6
    `);

    // Vendors by category
    const { rows: vendorsByCategory } = await db.query(`
      SELECT c.name as category, COUNT(v.id) as count 
      FROM categories c 
      LEFT JOIN vendors v ON c.id = v.category_id 
      GROUP BY c.id, c.name
    `);

    // Order status breakdown
    const { rows: ordersByStatus } = await db.query(`
      SELECT order_status, COUNT(*) as count 
      FROM orders 
      GROUP BY order_status
    `);

    // Summary stats
    const { rows: totalOrders } = await db.query('SELECT COUNT(*) as count FROM orders');
    const { rows: totalRevenue } = await db.query('SELECT COALESCE(SUM(total_amount), 0) as total FROM orders');
    const { rows: totalVendors } = await db.query('SELECT COUNT(*) as count FROM vendors');
    const { rows: totalUsers } = await db.query('SELECT COUNT(*) as count FROM users');

    res.json({
      ordersByMonth: ordersByMonth.reverse(),
      revenueByMonth: revenueByMonth.reverse(),
      vendorsByCategory,
      ordersByStatus,
      summary: {
        totalOrders: totalOrders[0].count,
        totalRevenue: totalRevenue[0].total,
        totalVendors: totalVendors[0].count,
        totalUsers: totalUsers[0].count
      }
    });
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
};
