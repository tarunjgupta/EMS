import { useState, useEffect } from 'react';
import API from '../../api';

export default function Reports() {
    const [data, setData] = useState(null);
    useEffect(() => { API.get('/admin/reports').then(res => setData(res.data)).catch(() => { }); }, []);
    if (!data) return <div className="dashboard"><div className="loading-screen"><div className="spinner"></div></div></div>;

    return (
        <div className="dashboard">
            <h1 className="page-title">Reports</h1>
            <div className="stats-grid">
                <div className="stat-card stat-purple"><div className="stat-icon">📦</div><div className="stat-info"><h3>{data.totalOrders}</h3><p>Total Orders</p></div></div>
                <div className="stat-card stat-green"><div className="stat-icon">💰</div><div className="stat-info"><h3>₹{Number(data.totalRevenue).toLocaleString()}</h3><p>Total Revenue</p></div></div>
                <div className="stat-card stat-blue"><div className="stat-icon">🏪</div><div className="stat-info"><h3>{data.totalVendors}</h3><p>Vendors</p></div></div>
                <div className="stat-card stat-orange"><div className="stat-icon">👥</div><div className="stat-info"><h3>{data.totalUsers}</h3><p>Users</p></div></div>
            </div>
            {data.recentOrders?.length > 0 && (
                <div className="section">
                    <h2>Recent Orders</h2>
                    <div className="table-wrapper">
                        <table>
                            <thead><tr><th>ID</th><th>User</th><th>Vendor</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
                            <tbody>
                                {data.recentOrders.map(o => (
                                    <tr key={o.id}>
                                        <td>#{o.id}</td><td>{o.user_name}</td><td>{o.vendor_name}</td>
                                        <td>₹{Number(o.total_amount).toLocaleString()}</td>
                                        <td><span className={`badge badge-${o.order_status === 'Received' ? 'warning' : 'success'}`}>{o.order_status}</span></td>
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
