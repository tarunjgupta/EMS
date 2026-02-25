import { useState, useEffect } from 'react';
import { Bar, Pie, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import API from '../api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

export default function Charts() {
    const [data, setData] = useState(null);
    useEffect(() => { API.get('/charts').then(res => setData(res.data)).catch(() => { }); }, []);

    if (!data) return <div className="dashboard"><div className="loading-screen"><div className="spinner"></div></div></div>;

    const ordersChart = {
        labels: data.ordersByMonth.map(d => d.month),
        datasets: [{ label: 'Orders', data: data.ordersByMonth.map(d => d.count), backgroundColor: 'rgba(99, 102, 241, 0.7)', borderColor: '#6366f1', borderWidth: 2, borderRadius: 8 }]
    };

    const revenueChart = {
        labels: data.revenueByMonth.map(d => d.month),
        datasets: [{ label: 'Revenue (₹)', data: data.revenueByMonth.map(d => d.total), backgroundColor: 'rgba(16, 185, 129, 0.7)', borderColor: '#10b981', borderWidth: 2, borderRadius: 8 }]
    };

    const vendorPie = {
        labels: data.vendorsByCategory.map(d => d.category),
        datasets: [{ data: data.vendorsByCategory.map(d => d.count), backgroundColor: ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'], borderWidth: 2, borderColor: '#1a1a2e' }]
    };

    const statusDoughnut = {
        labels: data.ordersByStatus.map(d => d.order_status),
        datasets: [{ data: data.ordersByStatus.map(d => d.count), backgroundColor: ['#f59e0b', '#3b82f6', '#10b981'], borderWidth: 2, borderColor: '#1a1a2e' }]
    };

    const chartOptions = { responsive: true, plugins: { legend: { labels: { color: '#e2e8f0' } }, title: { display: false } }, scales: { x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } }, y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } } } };
    const pieOptions = { responsive: true, plugins: { legend: { labels: { color: '#e2e8f0' }, position: 'bottom' } } };

    return (
        <div className="dashboard">
            <h1 className="page-title">Analytics & Charts</h1>
            <div className="stats-grid">
                <div className="stat-card stat-purple"><div className="stat-icon">📦</div><div className="stat-info"><h3>{data.summary.totalOrders}</h3><p>Orders</p></div></div>
                <div className="stat-card stat-green"><div className="stat-icon">💰</div><div className="stat-info"><h3>₹{Number(data.summary.totalRevenue).toLocaleString()}</h3><p>Revenue</p></div></div>
                <div className="stat-card stat-blue"><div className="stat-icon">🏪</div><div className="stat-info"><h3>{data.summary.totalVendors}</h3><p>Vendors</p></div></div>
                <div className="stat-card stat-orange"><div className="stat-icon">👥</div><div className="stat-info"><h3>{data.summary.totalUsers}</h3><p>Users</p></div></div>
            </div>
            <div className="chart-grid">
                <div className="chart-card"><h3>Orders by Month</h3><Bar data={ordersChart} options={chartOptions} /></div>
                <div className="chart-card"><h3>Revenue by Month</h3><Bar data={revenueChart} options={chartOptions} /></div>
                <div className="chart-card"><h3>Vendors by Category</h3><Pie data={vendorPie} options={pieOptions} /></div>
                <div className="chart-card"><h3>Order Status</h3><Doughnut data={statusDoughnut} options={pieOptions} /></div>
            </div>
        </div>
    );
}
