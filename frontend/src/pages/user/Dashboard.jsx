import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function UserDashboard() {
    const { user } = useAuth();

    return (
        <div className="dashboard">
            <h1 className="page-title">Welcome, {user?.name}!</h1>
            <p className="page-subtitle">Plan your perfect event with our trusted vendors</p>
            <div className="quick-actions">
                <div className="action-grid">
                    <Link to="/user/vendors" className="action-card action-large">
                        <span>🏪</span><p>Browse Vendors</p><small>Find event services</small>
                    </Link>
                    <Link to="/user/cart" className="action-card action-large">
                        <span>🛒</span><p>My Cart</p><small>View your items</small>
                    </Link>
                    <Link to="/user/guests" className="action-card action-large">
                        <span>📋</span><p>Guest List</p><small>Manage guests</small>
                    </Link>
                    <Link to="/user/orders" className="action-card action-large">
                        <span>📦</span><p>Order Status</p><small>Track orders</small>
                    </Link>
                </div>
            </div>
        </div>
    );
}
