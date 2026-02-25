import { useState, useEffect } from 'react';
import API from '../../api';

export default function OrderStatus() {
    const [orders, setOrders] = useState([]);
    useEffect(() => { API.get('/user/orders').then(res => setOrders(res.data)).catch(() => { }); }, []);

    const getStatusColor = (s) => {
        if (s === 'Received') return 'warning';
        if (s === 'Ready for Shipping') return 'info';
        if (s === 'Out For Delivery') return 'success';
        return 'default';
    };

    return (
        <div className="dashboard">
            <h1 className="page-title">Order Status</h1>
            {orders.length === 0 ? (
                <div className="empty-state-box"><span className="empty-icon">📦</span><p>No orders yet</p></div>
            ) : (
                <div className="table-wrapper">
                    <table>
                        <thead><tr><th>Order ID</th><th>Vendor</th><th>Amount</th><th>Address</th><th>Payment</th><th>Status</th><th>Date</th></tr></thead>
                        <tbody>
                            {orders.map(o => (
                                <tr key={o.id}>
                                    <td><strong>#{o.id}</strong></td><td>{o.vendor_name}</td>
                                    <td>₹{Number(o.total_amount).toLocaleString()}</td>
                                    <td>{o.address}, {o.city}, {o.state} - {o.pin_code}</td>
                                    <td>{o.payment_method}</td>
                                    <td><span className={`badge badge-${getStatusColor(o.order_status)}`}>{o.order_status}</span></td>
                                    <td>{new Date(o.created_at).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
