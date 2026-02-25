import { useState, useEffect } from 'react';
import API from '../../api';

export default function ManageUsers() {
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [editId, setEditId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const fetchUsers = () => API.get('/admin/users').then(res => setUsers(res.data)).catch(() => setError('Failed to load'));
    useEffect(() => { fetchUsers(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault(); setError(''); setSuccess('');
        if (!form.name || !form.email) return setError('Name and email required');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Invalid email');
        try {
            if (editId) {
                await API.put(`/admin/users/${editId}`, form);
                setSuccess('User updated');
            } else {
                if (!form.password) return setError('Password required');
                await API.post('/admin/users', form);
                setSuccess('User added');
            }
            setForm({ name: '', email: '', password: '' }); setEditId(null); setShowForm(false); fetchUsers();
        } catch (err) { setError(err.response?.data?.message || 'Failed'); }
    };

    const handleEdit = (u) => { setForm({ name: u.name, email: u.email, password: '' }); setEditId(u.id); setShowForm(true); };
    const handleDelete = async (id) => {
        if (!window.confirm('Delete this user?')) return;
        try { await API.delete(`/admin/users/${id}`); fetchUsers(); setSuccess('User deleted'); } catch { setError('Delete failed'); }
    };

    return (
        <div className="dashboard">
            <div className="page-header">
                <h1 className="page-title">Manage Users</h1>
                <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ name: '', email: '', password: '' }); }}>
                    {showForm ? 'Cancel' : '+ Add User'}
                </button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}
            {showForm && (
                <div className="form-card">
                    <h3>{editId ? 'Update User' : 'Add User'}</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-row">
                            <div className="form-group"><label>Name *</label><input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                            <div className="form-group"><label>Email *</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                        </div>
                        {!editId && <div className="form-group"><label>Password *</label><input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></div>}
                        <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Add'} User</button>
                    </form>
                </div>
            )}
            <div className="table-wrapper">
                <table>
                    <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Joined</th><th>Actions</th></tr></thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u.id}>
                                <td>{u.id}</td><td>{u.name}</td><td>{u.email}</td><td>{new Date(u.created_at).toLocaleDateString()}</td>
                                <td className="actions">
                                    <button className="btn btn-sm btn-info" onClick={() => handleEdit(u)}>Edit</button>
                                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(u.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                        {users.length === 0 && <tr><td colSpan="5" className="empty">No users found</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
