import { useState, useEffect } from 'react';
import API from '../../api';

export default function MyProducts() {
    const [products, setProducts] = useState([]);
    const [editId, setEditId] = useState(null);
    const [editForm, setEditForm] = useState({ name: '', price: '', status: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const fetchProducts = () => API.get('/vendor/products').then(res => setProducts(res.data)).catch(() => { });
    useEffect(() => { fetchProducts(); }, []);

    const handleUpdate = async (id) => {
        setError(''); setSuccess('');
        try {
            const fd = new FormData();
            fd.append('name', editForm.name);
            fd.append('price', editForm.price);
            fd.append('status', editForm.status);
            await API.put(`/vendor/products/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            setSuccess('Product updated'); setEditId(null); fetchProducts();
        } catch (err) { setError(err.response?.data?.message || 'Update failed'); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this product?')) return;
        try { await API.delete(`/vendor/products/${id}`); fetchProducts(); setSuccess('Product deleted'); } catch { setError('Delete failed'); }
    };

    return (
        <div className="dashboard">
            <h1 className="page-title">My Products</h1>
            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            <div className="product-grid">
                {products.map(p => (
                    <div key={p.id} className="product-card">
                        <div className="product-image">
                            <img src={`${import.meta.env.VITE_UPLOADS_BASE_URL || 'http://localhost:5000'}${p.image_path}`} alt={p.name} onError={e => e.target.src = 'https://placehold.co/300x200?text=No+Image'} />
                        </div>
                        <div className="product-info">
                            {editId === p.id ? (
                                <div className="edit-inline">
                                    <input type="text" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} />
                                    <input type="number" value={editForm.price} onChange={e => setEditForm({ ...editForm, price: e.target.value })} />
                                    <select value={editForm.status} onChange={e => setEditForm({ ...editForm, status: e.target.value })}>
                                        <option value="Available">Available</option>
                                        <option value="Unavailable">Unavailable</option>
                                    </select>
                                    <div className="actions">
                                        <button className="btn btn-sm btn-primary" onClick={() => handleUpdate(p.id)}>Save</button>
                                        <button className="btn btn-sm btn-outline" onClick={() => setEditId(null)}>Cancel</button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <h3>{p.name}</h3>
                                    <p className="price">₹{Number(p.price).toLocaleString()}</p>
                                    <span className={`badge badge-${p.status === 'Available' ? 'success' : 'warning'}`}>{p.status}</span>
                                    <div className="actions">
                                        <button className="btn btn-sm btn-info" onClick={() => { setEditId(p.id); setEditForm({ name: p.name, price: p.price, status: p.status }); }}>Edit</button>
                                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>Delete</button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                ))}
                {products.length === 0 && <p className="empty-state">No products yet. Add your first product!</p>}
            </div>
        </div>
    );
}
