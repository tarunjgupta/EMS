import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api';

export default function Cart() {
    const [cart, setCart] = useState([]);
    const navigate = useNavigate();

    const fetchCart = () => API.get('/user/cart').then(res => setCart(res.data)).catch(() => { });
    useEffect(() => { fetchCart(); }, []);

    const updateQty = async (id, quantity) => {
        try { await API.put(`/user/cart/${id}`, { quantity }); fetchCart(); } catch { }
    };
    const removeItem = async (id) => {
        try { await API.delete(`/user/cart/${id}`); fetchCart(); } catch { }
    };
    const clearCart = async () => {
        if (!window.confirm('Remove all items?')) return;
        try { await API.delete('/user/cart'); fetchCart(); } catch { }
    };

    const grandTotal = cart.reduce((sum, item) => sum + Number(item.total_price), 0);

    return (
        <div className="dashboard">
            <h1 className="page-title">My Cart</h1>
            {cart.length === 0 ? (
                <div className="empty-state-box">
                    <span className="empty-icon">🛒</span>
                    <p>Your cart is empty</p>
                    <button className="btn btn-primary" onClick={() => navigate('/user/vendors')}>Browse Vendors</button>
                </div>
            ) : (
                <>
                    <div className="table-wrapper">
                        <table>
                            <thead><tr><th>Image</th><th>Name</th><th>Price</th><th>Quantity</th><th>Total</th><th>Action</th></tr></thead>
                            <tbody>
                                {cart.map(item => (
                                    <tr key={item.id}>
                                        <td><img src={`${import.meta.env.VITE_UPLOADS_BASE_URL || 'http://localhost:5000'}${item.image_path}`} alt={item.product_name} className="cart-img" onError={e => e.target.src = 'https://placehold.co/60x60?text=No+Image'} /></td>
                                        <td><strong>{item.product_name}</strong><br /><small className="text-muted">{item.vendor_name}</small></td>
                                        <td>₹{Number(item.unit_price).toLocaleString()}</td>
                                        <td>
                                            <select value={item.quantity} onChange={e => updateQty(item.id, Number(e.target.value))}>
                                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => <option key={n} value={n}>{n}</option>)}
                                            </select>
                                        </td>
                                        <td className="price">₹{Number(item.total_price).toLocaleString()}</td>
                                        <td><button className="btn btn-sm btn-danger" onClick={() => removeItem(item.id)}>Remove</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="cart-footer">
                        <div className="grand-total">Grand Total: <strong>₹{grandTotal.toLocaleString()}</strong></div>
                        <div className="cart-actions">
                            <button className="btn btn-danger" onClick={clearCart}>Delete All</button>
                            <button className="btn btn-primary btn-lg" onClick={() => navigate('/user/checkout')}>Proceed to Checkout →</button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
