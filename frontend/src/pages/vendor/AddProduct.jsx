import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api';

export default function AddProduct() {
    const [form, setForm] = useState({ name: '', price: '' });
    const [image, setImage] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault(); setError('');
        if (!form.name) return setError('Product name required');
        if (!form.price || isNaN(form.price) || Number(form.price) <= 0) return setError('Valid price required');
        if (!image) return setError('Product image required');
        setLoading(true);
        try {
            const fd = new FormData();
            fd.append('name', form.name);
            fd.append('price', form.price);
            fd.append('image', image);
            await API.post('/vendor/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            navigate('/vendor/products');
        } catch (err) { setError(err.response?.data?.message || 'Failed'); }
        finally { setLoading(false); }
    };

    return (
        <div className="dashboard">
            <h1 className="page-title">Add New Product</h1>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-card">
                <form onSubmit={handleSubmit}>
                    <div className="form-group"><label>Product Name *</label><input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Product name" /></div>
                    <div className="form-group"><label>Price (₹) *</label><input type="number" min="1" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0.00" /></div>
                    <div className="form-group">
                        <label>Product Image *</label>
                        <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} className="file-input" />
                    </div>
                    {image && <div className="image-preview"><img src={URL.createObjectURL(image)} alt="Preview" /></div>}
                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>{loading ? 'Adding...' : 'Add Product'}</button>
                </form>
            </div>
        </div>
    );
}
