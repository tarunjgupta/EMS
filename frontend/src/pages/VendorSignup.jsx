import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api';

export default function VendorSignup() {
    const [form, setForm] = useState({ name: '', email: '', password: '', category_id: '', contact_details: '' });
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        API.get('/auth/session').then(() => {
            // Fetch categories without auth since this is public signup
            fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/admin/categories`).catch(() => { });
        });
        // Hardcode categories for signup
        setCategories([
            { id: 1, name: 'Catering' },
            { id: 2, name: 'Florist' },
            { id: 3, name: 'Decoration' },
            { id: 4, name: 'Lighting' }
        ]);
    }, []);

    const validate = () => {
        if (!form.name || !form.email || !form.password) return 'Name, email, and password are required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Invalid email format';
        if (form.password.length < 6) return 'Password must be at least 6 characters';
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const err = validate();
        if (err) return setError(err);
        setLoading(true); setError('');
        try {
            await API.post('/auth/vendor/signup', form);
            navigate('/vendor/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Signup failed');
        } finally { setLoading(false); }
    };

    return (
        <div className="auth-page">
            <div className="auth-card auth-card-wide">
                <div className="auth-header">
                    <span className="auth-icon">🏪</span>
                    <h2>Vendor Sign Up</h2>
                </div>
                {error && <div className="alert alert-error">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Name *</label>
                            <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your business name" />
                        </div>
                        <div className="form-group">
                            <label>Email *</label>
                            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="vendor@example.com" />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Password *</label>
                            <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
                        </div>
                        <div className="form-group">
                            <label>Category</label>
                            <select value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}>
                                <option value="">Select Category</option>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Contact Details</label>
                        <input type="text" value={form.contact_details} onChange={e => setForm({ ...form, contact_details: e.target.value })} placeholder="Phone or address" />
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? 'Signing up...' : 'Sign Up'}
                    </button>
                </form>
                <div className="auth-footer">
                    <Link to="/vendor/login">Already have an account? Login</Link>
                    <Link to="/">← Back to Home</Link>
                </div>
            </div>
        </div>
    );
}
