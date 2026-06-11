import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

export default function Index() {
    const { user } = useAuth();

    if (user) {
        return <Navigate to={`/${user.role}/dashboard`} replace />;
    }

    return (
        <div className="index-page">
            <div className="index-hero">
                <div className="hero-particles">
                    {[...Array(20)].map((_, i) => <div key={i} className="particle" style={{ '--delay': `${i * 0.5}s`, '--x': `${Math.random() * 100}%`, '--y': `${Math.random() * 100}%` }} />)}
                </div>
                <h1 className="hero-title">
                    <span className="brand-icon-large">🎪</span>
                    <span>Vendors & Customer Management System</span>
                </h1>
                <p className="hero-subtitle">Plan, manage, and execute unforgettable events</p>
                <div className="role-cards">
                    <div className="role-card role-admin">
                        <div className="role-icon">👑</div>
                        <h3>Admin</h3>
                        <p>Manage vendors, users, memberships & reports</p>
                        <Link to="/admin/login" className="btn btn-primary">Admin Login</Link>
                    </div>
                    <div className="role-card role-vendor">
                        <div className="role-icon">🏪</div>
                        <h3>Vendor</h3>
                        <p>List products, manage orders & track sales</p>
                        <Link to="/vendor/login" className="btn btn-primary">Vendor Login</Link>
                        <Link to="/vendor/signup" className="btn btn-outline">Sign Up</Link>
                    </div>
                    <div className="role-card role-user">
                        <div className="role-icon">🎉</div>
                        <h3>User</h3>
                        <p>Browse vendors, shop products & plan events</p>
                        <Link to="/user/login" className="btn btn-primary">User Login</Link>
                        <Link to="/user/signup" className="btn btn-outline">Sign Up</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
