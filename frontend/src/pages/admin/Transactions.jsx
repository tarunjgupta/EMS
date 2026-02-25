import { useState, useEffect } from 'react';
import API from '../../api';

export default function Transactions() {
    const [transactions, setTransactions] = useState([]);
    useEffect(() => { API.get('/admin/transactions').then(res => setTransactions(res.data)).catch(() => { }); }, []);

    return (
        <div className="dashboard">
            <h1 className="page-title">Transactions</h1>
            <div className="table-wrapper">
                <table>
                    <thead><tr><th>ID</th><th>Order ID</th><th>User</th><th>Vendor</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th></tr></thead>
                    <tbody>
                        {transactions.map(t => (
                            <tr key={t.id}>
                                <td>#{t.id}</td><td>#{t.order_id}</td><td>{t.user_name}</td><td>{t.vendor_name}</td>
                                <td>₹{Number(t.total_amount).toLocaleString()}</td><td>{t.payment_method}</td>
                                <td><span className={`badge badge-${t.payment_status === 'Completed' ? 'success' : 'warning'}`}>{t.payment_status}</span></td>
                                <td>{new Date(t.transaction_date).toLocaleDateString()}</td>
                            </tr>
                        ))}
                        {transactions.length === 0 && <tr><td colSpan="8" className="empty">No transactions found</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
