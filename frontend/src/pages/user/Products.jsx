import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../../api';

export default function Products() {
    const { vendorId } = useParams();
    const [products, setProducts] = useState([]);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        API.get(`/user/vendors/${vendorId}/products`)
            .then(res => {
                setProducts(res.data);
                setError('');
            })
            .catch(() => setError('Failed to load products'));
    }, [vendorId]);

    const addToCart = async (productId) => {
        try {
            await API.post('/user/cart', { product_id: productId, quantity: 1 });
            setError('');
            setSuccess('Added to cart!');
            setTimeout(() => setSuccess(''), 2000);
        } catch (err) {
            setSuccess('');
            setError(err.response?.data?.message || 'Failed to add');
        }
    };

    return (
        <div className="dashboard">
            <div className="page-header">
                <h1 className="page-title">Products</h1>
                <Link to="/user/vendors" className="btn btn-outline">← Back to Vendors</Link>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            <div className="product-grid">
                {products.map(p => (
                    <div key={p.id} className="product-card">
                        <div className="product-image">
                            <img src={`${import.meta.env.VITE_UPLOADS_BASE_URL || 'http://localhost:5000'}${p.image_path}`} alt={p.name} onError={e => e.target.src = 'https://placehold.co/300x200?text=No+Image'} />
                        </div>
                        <div className="product-info">
                            <h3>{p.name}</h3>
                            <p className="price">₹{Number(p.price).toLocaleString()}</p>
                            <button className="btn btn-primary btn-full" onClick={() => addToCart(p.id)}>Add to Cart 🛒</button>
                        </div>
                    </div>
                ))}
                {products.length === 0 && <p className="empty-state">No products available</p>}
            </div>
        </div>
    );
}
