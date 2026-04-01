import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, BookOpen, AlertCircle, TrendingUp, Search } from 'lucide-react';

const AdminDashboard = () => {
    const [stats, setStats] = useState({ total_students: 0, total_predictions: 0, average_predicted_score: 0, recent_predictions: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://13.60.63.146:8000/admin/dashboard', { headers: { Authorization: `Bearer ${token}` } });
                setStats(response.data);
            } catch (err) { console.error("Failed to fetch admin stats", err); } 
            finally { setLoading(false); }
        };
        fetchStats();
    }, []);

    const chartData = [
        { name: 'Mon', score: 65 }, { name: 'Tue', score: 72 }, { name: 'Wed', score: 68 },
        { name: 'Thu', score: 85 }, { name: 'Fri', score: 78 }, { name: 'Sat', score: 90 }, { name: 'Sun', score: 82 },
    ];

    if (loading) return <div className="flex-row justify-center" style={{ height: '100%' }}>Loading Analytics...</div>;

    return (
        <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
            <header className="card flex-row space-between" style={{ marginBottom: '2rem' }}>
                <div>
                    <h1 className="title-lg mb-0" style={{ marginBottom: 0 }}>Admin Insights</h1>
                    <p className="text-muted font-bold">Global Performance Monitoring System</p>
                </div>
                <div>
                    <button className="btn btn-outline" style={{ padding: '0.5rem' }}><Search size={20} /></button>
                </div>
            </header>

            <div className="grid-4" style={{ marginBottom: '2rem' }}>
                <div className="card stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary-color)' }}><Users size={24} /></div>
                    <div className="stat-title">Total Students</div>
                    <div className="stat-value">{stats.total_students}</div>
                </div>
                <div className="card stat-card success">
                    <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}><BookOpen size={24} /></div>
                    <div className="stat-title">Predictions Made</div>
                    <div className="stat-value">{stats.total_predictions}</div>
                </div>
                <div className="card stat-card warning">
                    <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}><TrendingUp size={24} /></div>
                    <div className="stat-title">Average Score</div>
                    <div className="stat-value">{Math.round(stats.average_predicted_score)}%</div>
                </div>
                <div className="card stat-card danger">
                    <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}><AlertCircle size={24} /></div>
                    <div className="stat-title">Risks Identified</div>
                    <div className="stat-value">{stats.recent_predictions.filter(p => p.status === 'Fail').length}</div>
                </div>
            </div>

            <div className="grid-2">
                <div className="card" style={{ minHeight: '400px' }}>
                    <h3 className="title-md" style={{ marginBottom: '2rem' }}>System Prediction Trends</h3>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--primary-color)" stopOpacity={0.2}/>
                                        <stop offset="95%" stopColor="var(--primary-color)" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'var(--text-muted)'}} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--text-muted)'}} />
                                <Tooltip contentStyle={{background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '0.5rem'}} />
                                <Area type="monotone" dataKey="score" stroke="var(--primary-color)" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card">
                    <h3 className="title-md" style={{ marginBottom: '2rem' }}>Recent Performance Forecasts</h3>
                    {stats.recent_predictions.length > 0 ? (
                        <div className="table-wrap">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Student Email</th>
                                        <th>Forecast Score</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stats.recent_predictions.map((p, i) => (
                                        <tr key={i}>
                                            <td style={{ fontWeight: '600' }}>{p.email}</td>
                                            <td style={{ fontWeight: '800' }}>{Math.round(p.score)}%</td>
                                            <td>
                                                <span className={`badge ${p.status === 'Pass' ? 'badge-success' : 'badge-danger'}`}>
                                                    {p.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center text-muted m-auto" style={{ padding: '3rem 0' }}>No results recorded yet. Waiting for student activity.</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
