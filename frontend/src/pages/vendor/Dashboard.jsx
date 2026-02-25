import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api';

export default function VendorDashboard() {
    const [products, setProducts] = useState([]);
    const [requests, setRequests] = useState([]);
    useEffect(() => {
        API.get('/vendor/products').then(res => setProducts(res.data)).catch(() => { });
        API.get('/vendor/requests').then(res => setRequests(res.data)).catch(() => { });
    }, []);

    return (
        <div className="dashboard">
            <h1 className="page-title">Vendor Dashboard</h1>
            <div className="stats-grid">
                <div className="stat-card stat-purple"><div className="stat-icon">📦</div><div className="stat-info"><h3>{products.length}</h3><p>My Products</p></div></div>
                <div className="stat-card stat-blue"><div className="stat-icon">📋</div><div className="stat-info"><h3>{requests.length}</h3><p>Orders</p></div></div>
                <div className="stat-card stat-green"><div className="stat-icon">💰</div><div className="stat-info"><h3>₹{requests.reduce((s, r) => s + Number(r.total_amount), 0).toLocaleString()}</h3><p>Revenue</p></div></div>
            </div>
            <div className="quick-actions">
                <h2>Quick Actions</h2>
                <div className="action-grid">
                    <Link to="/vendor/products" className="action-card"><span>📦</span><p>My Products</p></Link>
                    <Link to="/vendor/add-product" className="action-card"><span>➕</span><p>Add Product</p></Link>
                    <Link to="/vendor/requests" className="action-card"><span>📋</span><p>Requests</p></Link>
                    <Link to="/vendor/product-status" className="action-card"><span>🚚</span><p>Product Status</p></Link>
                    <Link to="/vendor/transactions" className="action-card"><span>💳</span><p>Transactions</p></Link>
                </div>
            </div>
        </div>
    );
}
