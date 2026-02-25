import { useState, useEffect } from 'react';
import API from '../../api';

export default function Memberships() {
    const [memberships, setMemberships] = useState([]);
    const [vendors, setVendors] = useState([]);
    const [mode, setMode] = useState('add'); // 'add' or 'update'
    const [addForm, setAddForm] = useState({ membership_number: '', vendor_id: '', duration: '6 months' });
    const [updateForm, setUpdateForm] = useState({ membership_number: '', duration: '6 months' });
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const fetchData = async () => {
        try {
            const [m, v] = await Promise.all([API.get('/admin/memberships'), API.get('/admin/vendors')]);
            setMemberships(m.data);
            setVendors(v.data);
        } catch { setError('Failed to load'); }
    };
    useEffect(() => { fetchData(); }, []);

    const handleAdd = async (e) => {
        e.preventDefault(); setError(''); setSuccess('');
        if (!addForm.membership_number || !addForm.vendor_id) return setError('Membership number and vendor required');
        try {
            await API.post('/admin/memberships', addForm);
            setSuccess('Membership added');
            setAddForm({ membership_number: '', vendor_id: '', duration: '6 months' });
            setShowForm(false); fetchData();
        } catch (err) { setError(err.response?.data?.message || 'Failed'); }
    };

    const handleUpdate = async (e) => {
        e.preventDefault(); setError(''); setSuccess('');
        if (!updateForm.membership_number) return setError('Membership number required');
        try {
            await API.put('/admin/memberships', updateForm);
            setSuccess('Membership extended');
            setUpdateForm({ membership_number: '', duration: '6 months' });
            setShowForm(false); fetchData();
        } catch (err) { setError(err.response?.data?.message || 'Failed'); }
    };

    return (
        <div className="dashboard">
            <div className="page-header">
                <h1 className="page-title">Membership Management</h1>
                <div className="btn-group">
                    <button className="btn btn-primary" onClick={() => { setShowForm(true); setMode('add'); setError(''); setSuccess(''); }}>+ Add Membership</button>
                    <button className="btn btn-info" onClick={() => { setShowForm(true); setMode('update'); setError(''); setSuccess(''); }}>Update Membership</button>
                    {showForm && <button className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>}
                </div>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            {showForm && mode === 'add' && (
                <div className="form-card">
                    <h3>Add Membership</h3>
                    <form onSubmit={handleAdd}>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Membership Number *</label>
                                <input type="text" value={addForm.membership_number} onChange={e => setAddForm({ ...addForm, membership_number: e.target.value })} placeholder="MEM-001" />
                            </div>
                            <div className="form-group">
                                <label>Vendor *</label>
                                <select value={addForm.vendor_id} onChange={e => setAddForm({ ...addForm, vendor_id: e.target.value })}>
                                    <option value="">Select Vendor</option>
                                    {vendors.filter(v => !v.membership_id).map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Duration</label>
                            <div className="radio-group">
                                {['6 months', '1 year', '2 years'].map(d => (
                                    <label key={d} className="radio-label">
                                        <input type="radio" name="add-duration" value={d} checked={addForm.duration === d} onChange={e => setAddForm({ ...addForm, duration: e.target.value })} />
                                        <span>{d}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary">Add Membership</button>
                    </form>
                </div>
            )}

            {showForm && mode === 'update' && (
                <div className="form-card">
                    <h3>Update / Extend Membership</h3>
                    <form onSubmit={handleUpdate}>
                        <div className="form-group">
                            <label>Membership Number *</label>
                            <input type="text" value={updateForm.membership_number} onChange={e => setUpdateForm({ ...updateForm, membership_number: e.target.value })} placeholder="Enter membership number" />
                        </div>
                        <div className="form-group">
                            <label>Extend By</label>
                            <div className="radio-group">
                                {['6 months', '1 year', '2 years'].map(d => (
                                    <label key={d} className="radio-label">
                                        <input type="radio" name="update-duration" value={d} checked={updateForm.duration === d} onChange={e => setUpdateForm({ ...updateForm, duration: e.target.value })} />
                                        <span>{d}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary">Extend Membership</button>
                    </form>
                </div>
            )}

            <div className="table-wrapper">
                <table>
                    <thead><tr><th>Membership #</th><th>Vendor</th><th>Duration</th><th>Start</th><th>End</th></tr></thead>
                    <tbody>
                        {memberships.map(m => (
                            <tr key={m.id}>
                                <td><strong>{m.membership_number}</strong></td><td>{m.vendor_name || '-'}</td><td>{m.duration}</td>
                                <td>{new Date(m.start_date).toLocaleDateString()}</td>
                                <td>{new Date(m.end_date).toLocaleDateString()}</td>
                            </tr>
                        ))}
                        {memberships.length === 0 && <tr><td colSpan="5" className="empty">No memberships found</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
