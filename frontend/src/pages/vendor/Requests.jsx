import { useState, useEffect } from 'react';
import API from '../../api';

export default function Requests() {
    const [requests, setRequests] = useState([]);
    useEffect(() => { API.get('/vendor/requests').then(res => setRequests(res.data)).catch(() => { }); }, []);

    return (
        <div className="dashboard">
            <h1 className="page-title">Incoming Requests</h1>
            <div className="table-wrapper">
                <table>
                    <thead><tr><th>Order ID</th><th>User</th><th>Email</th><th>Amount</th><th>Address</th><th>Status</th><th>Date</th></tr></thead>
                    <tbody>
                        {requests.map(r => (
                            <tr key={r.id}>
                                <td>#{r.id}</td><td>{r.user_name}</td><td>{r.user_email}</td>
                                <td>₹{Number(r.total_amount).toLocaleString()}</td>
                                <td>{r.address}, {r.city}</td>
                                <td><span className={`badge badge-${r.order_status === 'Received' ? 'warning' : r.order_status === 'Out For Delivery' ? 'success' : 'info'}`}>{r.order_status}</span></td>
                                <td>{new Date(r.created_at).toLocaleDateString()}</td>
                            </tr>
                        ))}
                        {requests.length === 0 && <tr><td colSpan="7" className="empty">No requests yet</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
