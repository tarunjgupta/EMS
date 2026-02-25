import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api';

export default function Vendors() {
    const [vendors, setVendors] = useState([]);
    const [categories, setCategories] = useState([]);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        API.get('/user/categories').then(res => setCategories(res.data)).catch(() => { });
        fetchVendors();
    }, []);

    const fetchVendors = (catId = '') => {
        const url = catId ? `/user/vendors?category_id=${catId}` : '/user/vendors';
        API.get(url).then(res => setVendors(res.data)).catch(() => { });
    };

    const handleFilter = (catId) => {
        setFilter(catId);
        fetchVendors(catId);
    };

    return (
        <div className="dashboard">
            <h1 className="page-title">Browse Vendors</h1>
            <div className="filter-bar">
                <button className={`filter-btn ${filter === '' ? 'active' : ''}`} onClick={() => handleFilter('')}>All</button>
                {categories.map(c => (
                    <button key={c.id} className={`filter-btn ${filter === String(c.id) ? 'active' : ''}`} onClick={() => handleFilter(String(c.id))}>{c.name}</button>
                ))}
            </div>
            <div className="vendor-grid">
                {vendors.map(v => (
                    <div key={v.id} className="vendor-card">
                        <div className="vendor-avatar">{v.name.charAt(0).toUpperCase()}</div>
                        <h3>{v.name}</h3>
                        <p className="vendor-category">{v.category_name || 'General'}</p>
                        <p className="vendor-contact">{v.contact_details || 'No contact info'}</p>
                        <Link to={`/user/vendors/${v.id}/products`} className="btn btn-primary btn-full">Shop Items</Link>
                    </div>
                ))}
                {vendors.length === 0 && <p className="empty-state">No vendors found</p>}
            </div>
        </div>
    );
}
