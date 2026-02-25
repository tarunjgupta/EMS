import { useState, useEffect } from 'react';
import API from '../../api';

export default function ManageVendors() {
    const [vendors, setVendors] = useState([]);
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState({ name: '', email: '', password: '', category_id: '', contact_details: '' });
    const [editId, setEditId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const fetchData = async () => {
        try {
            const [v, c] = await Promise.all([API.get('/admin/vendors'), API.get('/admin/categories')]);
            setVendors(v.data);
            setCategories(c.data);
        } catch (err) { setError('Failed to load data'); }
    };

    useEffect(() => { fetchData(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');
        if (!form.name || !form.email) return setError('Name and email required');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Invalid email');
        try {
            if (editId) {
                await API.put(`/admin/vendors/${editId}`, form);
                setSuccess('Vendor updated');
            } else {
                if (!form.password) return setError('Password required for new vendor');
                await API.post('/admin/vendors', form);
                setSuccess('Vendor added');
            }
            setForm({ name: '', email: '', password: '', category_id: '', contact_details: '' });
            setEditId(null); setShowForm(false);
            fetchData();
        } catch (err) { setError(err.response?.data?.message || 'Operation failed'); }
    };

    const handleEdit = (v) => {
        setForm({ name: v.name, email: v.email, password: '', category_id: v.category_id || '', contact_details: v.contact_details || '' });
        setEditId(v.id); setShowForm(true); setError(''); setSuccess('');
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this vendor?')) return;
        try { await API.delete(`/admin/vendors/${id}`); fetchData(); setSuccess('Vendor deleted'); } catch { setError('Delete failed'); }
    };

    return (
        <div className="dashboard">
            <div className="page-header">
                <h1 className="page-title">Manage Vendors</h1>
                <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ name: '', email: '', password: '', category_id: '', contact_details: '' }); }}>
                    {showForm ? 'Cancel' : '+ Add Vendor'}
                </button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            {showForm && (
                <div className="form-card">
                    <h3>{editId ? 'Update Vendor' : 'Add Vendor'}</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-row">
                            <div className="form-group"><label>Name *</label><input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                            <div className="form-group"><label>Email *</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                        </div>
                        <div className="form-row">
                            {!editId && <div className="form-group"><label>Password *</label><input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></div>}
                            <div className="form-group">
                                <label>Category</label>
                                <select value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}>
                                    <option value="">Select</option>
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="form-group"><label>Contact</label><input type="text" value={form.contact_details} onChange={e => setForm({ ...form, contact_details: e.target.value })} /></div>
                        <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Add'} Vendor</button>
                    </form>
                </div>
            )}

            <div className="table-wrapper">
                <table>
                    <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Category</th><th>Membership</th><th>Contact</th><th>Actions</th></tr></thead>
                    <tbody>
                        {vendors.map(v => (
                            <tr key={v.id}>
                                <td>{v.id}</td><td>{v.name}</td><td>{v.email}</td><td>{v.category_name || '-'}</td><td>{v.membership_number || '-'}</td><td>{v.contact_details || '-'}</td>
                                <td className="actions">
                                    <button className="btn btn-sm btn-info" onClick={() => handleEdit(v)}>Edit</button>
                                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(v.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                        {vendors.length === 0 && <tr><td colSpan="7" className="empty">No vendors found</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
