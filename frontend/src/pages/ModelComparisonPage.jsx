import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Brain, Cpu, Layers, Network, Trophy, Clock, Target, BarChart2, TrendingUp, Award } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line,
} from 'recharts';

const API = 'http://13.60.63.146:8000';

const ICONS = { brain: Brain, cpu: Cpu, layers: Layers, network: Network };

const MetricBadge = ({ label, value, unit, best }) => (
  <div style={{
    padding: '0.5rem 0.75rem', borderRadius: '0.5rem',
    background: best ? 'rgba(16,185,129,0.1)' : 'var(--bg-color)',
    border: best ? '1px solid rgba(16,185,129,0.3)' : '1px solid var(--border-color)',
    textAlign: 'center', flex: 1,
  }}>
    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '0.25rem' }}>{label}</div>
    <div style={{ fontSize: '1.1rem', fontWeight: 900, color: best ? '#10b981' : 'var(--text-main)' }}>
      {value}{unit} {best && <Award size={14} style={{ verticalAlign: 'middle' }} />}
    </div>
  </div>
);

const ModelComparisonPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedMetric, setSelectedMetric] = useState('accuracy');

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get(`${API}/api/model-comparison`);
        setData(res.data);
      } catch (e) {
        setError(e.response?.data?.detail || 'Failed to load comparison data. Run compare_models.py first.');
      } finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return (
    <div className="flex-col justify-center text-center" style={{ minHeight: '60vh' }}>
      <Brain size={64} className="m-auto text-muted" style={{ animation: 'fadeIn 1s infinite alternate' }} />
      <h2 className="title-md mt-4">Loading Model Comparison...</h2>
    </div>
  );

  if (error) return (
    <div className="card text-center" style={{ maxWidth: 600, margin: '4rem auto' }}>
      <Brain size={56} className="m-auto" style={{ color: 'var(--danger)', marginBottom: '1rem' }} />
      <h2 className="title-md">Comparison Not Available</h2>
      <p className="text-muted" style={{ margin: '1rem 0' }}>{error}</p>
      <code style={{ background: 'var(--bg-color)', padding: '0.75rem', borderRadius: '0.5rem', display: 'block', fontSize: '0.9rem' }}>
        py ml_model/compare_models.py
      </code>
    </div>
  );

  const models = data.models;
  const histories = data.epoch_histories;

  // Find best for each metric
  const bestAccuracy = Math.max(...models.map(m => m.accuracy));
  const bestR2 = Math.max(...models.map(m => m.r2));
  const bestMAE = Math.min(...models.map(m => m.mae));
  const bestRMSE = Math.min(...models.map(m => m.rmse));
  const bestTime = Math.min(...models.map(m => m.train_time));
  const winner = models.find(m => m.accuracy === bestAccuracy);

  // Chart data
  const barData = models.map(m => ({
    name: m.name, accuracy: m.accuracy, r2: m.r2 * 100, mae: m.mae, rmse: m.rmse, color: m.color,
  }));

  const radarData = [
    { metric: 'Accuracy', ...Object.fromEntries(models.map(m => [m.name, m.accuracy])) },
    { metric: 'R² Score', ...Object.fromEntries(models.map(m => [m.name, m.r2 * 100])) },
    { metric: 'Speed', ...Object.fromEntries(models.map(m => [m.name, Math.max(0, 100 - m.train_time)])) },
    { metric: 'Low Error', ...Object.fromEntries(models.map(m => [m.name, Math.max(0, 100 - m.mae)])) },
  ];

  // Loss curve data
  const maxEpochs = Math.max(...Object.values(histories).map(h => h.loss.length));
  const lossCurveData = Array.from({ length: maxEpochs }, (_, i) => {
    const point = { epoch: i + 1 };
    for (const [name, h] of Object.entries(histories)) {
      if (i < h.val_loss.length) point[name] = h.val_loss[i];
    }
    return point;
  });

  const tooltipStyle = { background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '0.5rem' };

  const metricOptions = [
    { key: 'accuracy', label: 'Accuracy %' },
    { key: 'r2', label: 'R² Score' },
    { key: 'mae', label: 'MAE (lower=better)' },
    { key: 'rmse', label: 'RMSE (lower=better)' },
  ];

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto', paddingBottom: '3rem' }}>
      {/* Header */}
      <header className="flex-row space-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="title-lg">Model Comparison</h1>
          <p className="text-muted">4 Deep Learning architectures trained on {data.dataset_size} samples — {data.test_size} test set</p>
        </div>
        <div className="badge badge-success" style={{ fontSize: '1rem', padding: '0.5rem 1.25rem' }}>
          <Trophy size={18} /> Winner: {winner?.name}
        </div>
      </header>

      {/* Model Cards */}
      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        {models.map((m, i) => {
          const Icon = ICONS[m.icon] || Brain;
          const isWinner = m.accuracy === bestAccuracy;
          return (
            <div key={i} className="card" style={{
              border: isWinner ? '2px solid #10b981' : '1px solid var(--border-color)',
              position: 'relative', overflow: 'hidden',
            }}>
              {isWinner && (
                <div style={{ position: 'absolute', top: 10, right: -30, background: '#10b981', color: 'white', padding: '2px 40px', fontSize: '0.7rem', fontWeight: 800, transform: 'rotate(45deg)' }}>
                  BEST
                </div>
              )}
              <div className="flex-row gap-2" style={{ marginBottom: '1rem' }}>
                <div style={{ padding: '0.75rem', background: `${m.color}15`, borderRadius: '0.75rem' }}>
                  <Icon size={28} style={{ color: m.color }} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{m.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.params.toLocaleString()} params</div>
                </div>
              </div>
              <p className="text-muted" style={{ fontSize: '0.8rem', marginBottom: '1rem', minHeight: '2.5rem' }}>{m.desc}</p>

              <div style={{ fontSize: '2.5rem', fontWeight: 900, color: m.color, textAlign: 'center', margin: '0.5rem 0' }}>
                {m.accuracy}%
              </div>
              <div className="text-center text-muted" style={{ fontSize: '0.8rem', marginBottom: '1rem' }}>Accuracy</div>

              <div className="flex-row gap-1" style={{ flexWrap: 'wrap' }}>
                <MetricBadge label="R²" value={m.r2} unit="" best={m.r2 === bestR2} />
                <MetricBadge label="MAE" value={m.mae} unit="" best={m.mae === bestMAE} />
                <MetricBadge label="Time" value={m.train_time} unit="s" best={m.train_time === bestTime} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        {/* Bar Chart with metric selector */}
        <div className="card">
          <div className="flex-row space-between" style={{ marginBottom: '1.5rem' }}>
            <h3 className="title-md" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BarChart2 size={18} /> Performance Comparison
            </h3>
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="input" style={{ width: 'auto', padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
            >
              {metricOptions.map(o => <option key={o.key} value={o.key}>{o.label}</option>)}
            </select>
          </div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} barSize={40}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey={selectedMetric} radius={[8, 8, 0, 0]}>
                  {barData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar */}
        <div className="card">
          <h3 className="title-md" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Target size={18} /> Multi-Dimensional Comparison
          </h3>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border-color)" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                {models.map(m => (
                  <Radar key={m.name} name={m.name} dataKey={m.name} stroke={m.color} fill={m.color} fillOpacity={0.1} strokeWidth={2} />
                ))}
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Loss Curves */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 className="title-md" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <TrendingUp size={18} /> Training Loss Curves (Validation)
        </h3>
        <div style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lossCurveData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
              <XAxis dataKey="epoch" label={{ value: 'Epoch', fill: 'var(--text-muted)', position: 'insideBottom', offset: -5, fontSize: 12 }} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis label={{ value: 'Val Loss (MSE)', fill: 'var(--text-muted)', angle: -90, position: 'insideLeft', fontSize: 12 }} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              {models.map(m => (
                <Line key={m.name} type="monotone" dataKey={m.name} stroke={m.color} strokeWidth={2} dot={false} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Table */}
      <div className="card">
        <h3 className="title-md" style={{ marginBottom: '1.5rem' }}>Detailed Metrics Table</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Model</th>
                <th>Accuracy</th>
                <th>R² Score</th>
                <th>MAE</th>
                <th>RMSE</th>
                <th>Parameters</th>
                <th>Epochs</th>
                <th>Train Time</th>
              </tr>
            </thead>
            <tbody>
              {models.sort((a, b) => b.accuracy - a.accuracy).map((m, i) => (
                <tr key={i}>
                  <td>
                    <div className="flex-row gap-1">
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: m.color }} />
                      <b>{m.name}</b>
                      {m.accuracy === bestAccuracy && <span className="badge badge-success" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>BEST</span>}
                    </div>
                  </td>
                  <td style={{ fontWeight: 800, color: m.accuracy === bestAccuracy ? '#10b981' : 'inherit' }}>{m.accuracy}%</td>
                  <td style={{ fontWeight: m.r2 === bestR2 ? 800 : 400 }}>{m.r2}</td>
                  <td style={{ fontWeight: m.mae === bestMAE ? 800 : 400 }}>{m.mae}</td>
                  <td>{m.rmse}</td>
                  <td>{m.params.toLocaleString()}</td>
                  <td>{m.epochs_trained}</td>
                  <td>{m.train_time}s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ModelComparisonPage;
