import { useState, useEffect } from 'react';
import API from '../../api';

export default function GuestList() {
    const [guests, setGuests] = useState([]);
    const [form, setForm] = useState({ guest_name: '', guest_contact: '' });
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState('');

    const fetchGuests = () => API.get('/user/guests').then(res => setGuests(res.data)).catch(() => { });
    useEffect(() => { fetchGuests(); }, []);

    const handleAdd = async (e) => {
        e.preventDefault(); setError('');
        if (!form.guest_name || !form.guest_contact) return setError('Name and contact required');
        try {
            await API.post('/user/guests', form);
            setForm({ guest_name: '', guest_contact: '' }); setShowForm(false); fetchGuests();
        } catch (err) { setError(err.response?.data?.message || 'Failed'); }
    };

    const handleDelete = async (id) => {
        try { await API.delete(`/user/guests/${id}`); fetchGuests(); } catch { }
    };

    return (
        <div className="dashboard">
            <div className="page-header">
                <h1 className="page-title">Guest List</h1>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancel' : '+ Add Guest'}
                </button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            {showForm && (
                <div className="form-card">
                    <form onSubmit={handleAdd}>
                        <div className="form-row">
                            <div className="form-group"><label>Guest Name *</label><input type="text" value={form.guest_name} onChange={e => setForm({ ...form, guest_name: e.target.value })} placeholder="Guest name" /></div>
                            <div className="form-group"><label>Contact *</label><input type="text" value={form.guest_contact} onChange={e => setForm({ ...form, guest_contact: e.target.value })} placeholder="Phone number" /></div>
                        </div>
                        <button type="submit" className="btn btn-primary">Add Guest</button>
                    </form>
                </div>
            )}
            <div className="table-wrapper">
                <table>
                    <thead><tr><th>#</th><th>Name</th><th>Contact</th><th>Action</th></tr></thead>
                    <tbody>
                        {guests.map((g, i) => (
                            <tr key={g.id}>
                                <td>{i + 1}</td><td>{g.guest_name}</td><td>{g.guest_contact}</td>
                                <td><button className="btn btn-sm btn-danger" onClick={() => handleDelete(g.id)}>Remove</button></td>
                            </tr>
                        ))}
                        {guests.length === 0 && <tr><td colSpan="4" className="empty">No guests added</td></tr>}
                    </tbody>
                </table>
            </div>
            {guests.length > 0 && <p className="text-muted">Total Guests: <strong>{guests.length}</strong></p>}
        </div>
    );
}
