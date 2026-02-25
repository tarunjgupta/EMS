import { useLocation, useNavigate } from 'react-router-dom';

export default function OrderSuccess() {
    const location = useLocation();
    const navigate = useNavigate();
    const { orderIds = [], grandTotal = 0 } = location.state || {};

    return (
        <div className="dashboard">
            <div className="success-page">
                <div className="success-popup">
                    <div className="success-icon">✅</div>
                    <h1>THANK YOU!</h1>
                    <p className="success-message">Your order has been placed successfully</p>
                    <div className="order-details">
                        <div className="detail-row">
                            <span>Order ID(s):</span>
                            <strong>{orderIds.map(id => `#${id}`).join(', ') || 'N/A'}</strong>
                        </div>
                        <div className="detail-row">
                            <span>Total Amount:</span>
                            <strong className="total-amount">₹{Number(grandTotal).toLocaleString()}</strong>
                        </div>
                    </div>
                    <div className="success-actions">
                        <button className="btn btn-primary btn-lg" onClick={() => navigate('/user/vendors')}>Continue Shopping</button>
                        <button className="btn btn-outline" onClick={() => navigate('/user/orders')}>View Orders</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
