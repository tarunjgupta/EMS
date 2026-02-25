import { useState, useEffect } from 'react';
import API from '../../api';

export default function ProductStatus() {
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const fetchOrders = () => API.get('/vendor/requests').then(res => setOrders(res.data)).catch(() => { });
    useEffect(() => { fetchOrders(); }, []);

    const updateStatus = async (id, status) => {
        setError(''); setSuccess('');
        try {
            await API.put(`/vendor/orders/${id}/status`, { order_status: status });
            setSuccess(`Order #${id} updated to "${status}"`);
            fetchOrders();
        } catch (err) { setError(err.response?.data?.message || 'Update failed'); }
    };

    return (
        <div className="dashboard">
            <h1 className="page-title">Product Status</h1>
            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            <div className="table-wrapper">
                <table>
                    <thead><tr><th>Order</th><th>Name</th><th>Email</th><th>Address</th><th>Current Status</th><th>Update Status</th></tr></thead>
                    <tbody>
                        {orders.map(o => (
                            <tr key={o.id}>
                                <td>#{o.id}</td><td>{o.user_name}</td><td>{o.user_email}</td>
                                <td>{o.address}, {o.city}, {o.state} - {o.pin_code}</td>
                                <td><span className={`badge badge-${o.order_status === 'Received' ? 'warning' : o.order_status === 'Out For Delivery' ? 'success' : 'info'}`}>{o.order_status}</span></td>
                                <td>
                                    <div className="radio-group radio-compact">
                                        {['Received', 'Ready for Shipping', 'Out For Delivery'].map(s => (
                                            <label key={s} className="radio-label">
                                                <input type="radio" name={`status-${o.id}`} value={s} checked={o.order_status === s} onChange={() => updateStatus(o.id, s)} />
                                                <span className="radio-text">{s}</span>
                                            </label>
                                        ))}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {orders.length === 0 && <tr><td colSpan="6" className="empty">No orders</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
