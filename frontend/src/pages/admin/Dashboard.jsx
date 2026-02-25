import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api';

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        API.get('/admin/reports').then(res => setStats(res.data)).catch(() => { });
    }, []);

    return (
        <div className="dashboard">
            <h1 className="page-title">Admin Dashboard</h1>
            <div className="stats-grid">
                <div className="stat-card stat-purple">
                    <div className="stat-icon">🏪</div>
                    <div className="stat-info">
                        <h3>{stats?.totalVendors || 0}</h3>
                        <p>Total Vendors</p>
                    </div>
                </div>
                <div className="stat-card stat-blue">
                    <div className="stat-icon">👥</div>
                    <div className="stat-info">
                        <h3>{stats?.totalUsers || 0}</h3>
                        <p>Total Users</p>
                    </div>
                </div>
                <div className="stat-card stat-green">
                    <div className="stat-icon">📦</div>
                    <div className="stat-info">
                        <h3>{stats?.totalOrders || 0}</h3>
                        <p>Total Orders</p>
                    </div>
                </div>
                <div className="stat-card stat-orange">
                    <div className="stat-icon">💰</div>
                    <div className="stat-info">
                        <h3>₹{Number(stats?.totalRevenue || 0).toLocaleString()}</h3>
                        <p>Total Revenue</p>
                    </div>
                </div>
            </div>

            <div className="quick-actions">
                <h2>Quick Actions</h2>
                <div className="action-grid">
                    <Link to="/admin/vendors" className="action-card">
                        <span>🏪</span><p>Manage Vendors</p>
                    </Link>
                    <Link to="/admin/users" className="action-card">
                        <span>👥</span><p>Manage Users</p>
                    </Link>
                    <Link to="/admin/memberships" className="action-card">
                        <span>🎫</span><p>Memberships</p>
                    </Link>
                    <Link to="/admin/reports" className="action-card">
                        <span>📊</span><p>Reports</p>
                    </Link>
                    <Link to="/admin/transactions" className="action-card">
                        <span>💳</span><p>Transactions</p>
                    </Link>
                    <Link to="/charts" className="action-card">
                        <span>📈</span><p>Charts</p>
                    </Link>
                </div>
            </div>

            {stats?.recentOrders?.length > 0 && (
                <div className="section">
                    <h2>Recent Orders</h2>
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr><th>ID</th><th>User</th><th>Vendor</th><th>Amount</th><th>Status</th><th>Date</th></tr>
                            </thead>
                            <tbody>
                                {stats.recentOrders.map(o => (
                                    <tr key={o.id}>
                                        <td>#{o.id}</td>
                                        <td>{o.user_name}</td>
                                        <td>{o.vendor_name}</td>
                                        <td>₹{Number(o.total_amount).toLocaleString()}</td>
                                        <td><span className={`badge badge-${o.order_status === 'Received' ? 'warning' : o.order_status === 'Out For Delivery' ? 'success' : 'info'}`}>{o.order_status}</span></td>
                                        <td>{new Date(o.created_at).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
