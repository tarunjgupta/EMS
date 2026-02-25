import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    if (!user) return null;

    const getLinks = () => {
        switch (user.role) {
            case 'admin':
                return (
                    <>
                        <Link to="/admin/dashboard">Dashboard</Link>
                        <Link to="/admin/vendors">Vendors</Link>
                        <Link to="/admin/users">Users</Link>
                        <Link to="/admin/memberships">Memberships</Link>
                        <Link to="/admin/reports">Reports</Link>
                        <Link to="/admin/transactions">Transactions</Link>
                        <Link to="/charts">Charts</Link>
                    </>
                );
            case 'vendor':
                return (
                    <>
                        <Link to="/vendor/dashboard">Dashboard</Link>
                        <Link to="/vendor/products">My Products</Link>
                        <Link to="/vendor/add-product">Add Product</Link>
                        <Link to="/vendor/requests">Requests</Link>
                        <Link to="/vendor/product-status">Product Status</Link>
                        <Link to="/vendor/transactions">Transactions</Link>
                    </>
                );
            case 'user':
                return (
                    <>
                        <Link to="/user/dashboard">Dashboard</Link>
                        <Link to="/user/vendors">Vendors</Link>
                        <Link to="/user/cart">Cart</Link>
                        <Link to="/user/guests">Guest List</Link>
                        <Link to="/user/orders">Order Status</Link>
                    </>
                );
            default:
                return null;
        }
    };

    return (
        <nav className="navbar">
            <div className="nav-brand">
                <Link to={`/${user.role}/dashboard`}>
                    <span className="brand-icon">🎪</span> EMS
                </Link>
            </div>
            <div className="nav-links">{getLinks()}</div>
            <div className="nav-user">
                <span className="user-badge">{user.role.toUpperCase()}</span>
                <span className="user-name">{user.name}</span>
                <button onClick={handleLogout} className="btn-logout">Logout</button>
            </div>
        </nav>
    );
}
