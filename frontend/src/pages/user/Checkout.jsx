import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../api';

export default function Checkout() {
    const { user } = useAuth();
    const [form, setForm] = useState({
        address: '', city: '', state: '', pin_code: '', phone: '', payment_method: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const validate = () => {
        const { address, city, state, pin_code, phone, payment_method } = form;
        if (!address || !city || !state || !pin_code || !phone || !payment_method) return 'All fields are required';
        if (!/^\d{6}$/.test(pin_code)) return 'Pin code must be 6 digits';
        if (!/^\d{10}$/.test(phone)) return 'Phone must be 10 digits';
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const err = validate();
        if (err) return setError(err);
        setLoading(true); setError('');
        try {
            const res = await API.post('/user/checkout', form);
            navigate('/user/order-success', { state: { orderIds: res.data.orderIds, grandTotal: res.data.grandTotal } });
        } catch (err) {
            setError(err.response?.data?.message || 'Checkout failed');
        } finally { setLoading(false); }
    };

    return (
        <div className="dashboard">
            <h1 className="page-title">Checkout</h1>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-card">
                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group"><label>Name</label><input type="text" value={user?.name || ''} disabled /></div>
                        <div className="form-group"><label>Email</label><input type="email" value={user?.email || ''} disabled /></div>
                    </div>
                    <div className="form-group"><label>Address *</label><input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Full address" /></div>
                    <div className="form-row">
                        <div className="form-group"><label>City *</label><input type="text" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="City" /></div>
                        <div className="form-group"><label>State *</label><input type="text" value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} placeholder="State" /></div>
                    </div>
                    <div className="form-row">
                        <div className="form-group"><label>Pin Code *</label><input type="text" maxLength="6" value={form.pin_code} onChange={e => setForm({ ...form, pin_code: e.target.value.replace(/\D/g, '') })} placeholder="6-digit pin" /></div>
                        <div className="form-group"><label>Phone *</label><input type="text" maxLength="10" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })} placeholder="10-digit phone" /></div>
                    </div>
                    <div className="form-group">
                        <label>Payment Method *</label>
                        <select value={form.payment_method} onChange={e => setForm({ ...form, payment_method: e.target.value })}>
                            <option value="">Select Payment Method</option>
                            <option value="Cash">Cash</option>
                            <option value="UPI">UPI</option>
                        </select>
                    </div>
                    <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                        {loading ? 'Placing Order...' : 'Place Order'}
                    </button>
                </form>
            </div>
        </div>
    );
}
