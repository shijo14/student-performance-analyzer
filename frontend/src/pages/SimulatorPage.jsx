import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { Sliders, Zap, TrendingUp, Target, BookOpen, Clock, CheckSquare, Users } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';

const API = 'http://13.60.63.146:8000';

// Debounce hook
function useDebounce(fn, delay) {
  const ref = useRef(null);
  return (...args) => {
    clearTimeout(ref.current);
    ref.current = setTimeout(() => fn(...args), delay);
  };
}

const SliderCard = ({ icon: Icon, label, value, min, max, step = 1, unit, color, onChange }) => {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="card card-sm" style={{ borderLeft: `4px solid ${color}` }}>
      <div className="flex-row space-between" style={{ marginBottom: '0.75rem' }}>
        <div className="flex-row gap-1">
          <Icon size={18} style={{ color }} />
          <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{label}</span>
        </div>
        <span style={{ fontWeight: 900, fontSize: '1.4rem', color }}>{value}{unit}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{
          width: '100%', height: '6px', cursor: 'pointer', appearance: 'none',
          background: `linear-gradient(to right, ${color} ${pct}%, var(--border-color) ${pct}%)`,
          borderRadius: '3px', outline: 'none', border: 'none',
        }}
      />
      <div className="flex-row space-between" style={{ marginTop: '0.25rem' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{min}{unit}</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{max}{unit}</span>
      </div>
    </div>
  );
};

const ScoreBar = ({ score, label, color }) => {
  const capped = Math.min(100, Math.max(0, score));
  return (
    <div style={{ marginBottom: '0.75rem' }}>
      <div className="flex-row space-between" style={{ marginBottom: '0.25rem' }}>
        <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{label}</span>
        <span style={{ fontWeight: 800, color }}>{Math.round(capped)}%</span>
      </div>
      <div style={{ height: '10px', background: 'var(--border-color)', borderRadius: '5px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${capped}%`, background: color, borderRadius: '5px', transition: 'width 0.5s ease' }} />
      </div>
    </div>
  );
};

const SimulatorPage = () => {
  const [metrics, setMetrics] = useState({ attendance: 75, study_hours: 20, prev_score: 70, assignment: 75 });
  const [score, setScore] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchPrediction = useCallback(async (m) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    setLoading(true);
    try {
      const row = [m.attendance, m.study_hours, m.prev_score, m.assignment];
      const payload = { history: [row, row, row, row] }; // all semesters same for sim
      const res = await axios.post(`${API}/predict`, payload, { headers: { Authorization: `Bearer ${token}` } });
      const s = parseFloat(res.data.predicted_score.toFixed(1));
      setScore(s);
      setHistory(prev => [...prev.slice(-19), { time: new Date().toLocaleTimeString(), score: s }]);
    } catch (e) { /* silent */ }
    finally { setLoading(false); }
  }, []);

  const debouncedFetch = useDebounce(fetchPrediction, 400);

  const handleChange = (field, value) => {
    const updated = { ...metrics, [field]: value };
    setMetrics(updated);
    debouncedFetch(updated);
  };

  useEffect(() => { fetchPrediction(metrics); }, []); // Run once on mount

  // Scenario comparison data
  const scenarios = [
    { label: 'Current Habits', ...metrics },
    { label: 'Skip Attendance', attendance: Math.max(0, metrics.attendance - 25), study_hours: metrics.study_hours, prev_score: Math.max(0, metrics.prev_score - 10), assignment: metrics.assignment },
    { label: 'All-Star Student', attendance: 95, study_hours: Math.min(60, metrics.study_hours + 15), prev_score: Math.min(100, metrics.prev_score + 10), assignment: 95 },
    { label: 'Exam Focus Only', attendance: metrics.attendance, study_hours: Math.min(60, metrics.study_hours + 10), prev_score: Math.min(100, metrics.prev_score + 15), assignment: Math.max(0, metrics.assignment - 15) },
  ];

  const passColor = (s) => s >= 70 ? '#10b981' : s >= 50 ? '#f59e0b' : '#ef4444';
  const passBadge = (s) => s >= 50 ? 'badge-success' : 'badge-danger';

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto', paddingBottom: '3rem' }}>
      <header className="flex-row space-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="title-lg">What-If Simulator</h1>
          <p className="text-muted">Drag the sliders — the LSTM model predicts your score in real time</p>
        </div>
        <div className="badge badge-primary"><Zap size={16} /> Live LSTM Inference</div>
      </header>

      <div className="grid-2" style={{ gridTemplateColumns: '1fr 1.2fr', marginBottom: '2rem' }}>
        {/* Sliders */}
        <div className="flex-col gap-2">
          <SliderCard icon={Users} label="Attendance" value={metrics.attendance} min={0} max={100} unit="%" color="#6366f1" onChange={(v) => handleChange('attendance', v)} />
          <SliderCard icon={Clock} label="Weekly Study Hours" value={metrics.study_hours} min={0} max={60} unit="h" color="#10b981" onChange={(v) => handleChange('study_hours', v)} />
          <SliderCard icon={BookOpen} label="Exam Score" value={metrics.prev_score} min={0} max={100} unit="%" color="#f59e0b" onChange={(v) => handleChange('prev_score', v)} />
          <SliderCard icon={CheckSquare} label="Assignment Completion" value={metrics.assignment} min={0} max={100} unit="%" color="#ec4899" onChange={(v) => handleChange('assignment', v)} />
        </div>

        {/* Live Result Panel */}
        <div className="flex-col gap-2">
          <div className="card text-center" style={{ flex: '0 0 auto' }}>
            <p style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>LSTM Prediction</p>
            <div style={{
              fontSize: '5rem', fontWeight: 900, lineHeight: 1,
              color: score !== null ? passColor(score) : 'var(--text-muted)',
              transition: 'color 0.4s',
            }}>
              {score !== null ? `${Math.round(score)}%` : '—'}
            </div>
            {score !== null && (
              <span className={`badge ${passBadge(score)}`} style={{ marginTop: '0.75rem', fontSize: '0.95rem', padding: '0.4rem 1.5rem' }}>
                {score >= 50 ? '✅ PASS' : '⚠️ AT RISK'}
              </span>
            )}
            {loading && <p className="text-muted" style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>Updating...</p>}
          </div>

          {/* Live score history chart */}
          <div className="card" style={{ flex: 1 }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={16} /> Prediction History (live)
            </h3>
            <div style={{ height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history}>
                  <defs>
                    <linearGradient id="liveGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary-color)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="var(--primary-color)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <XAxis dataKey="time" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                  <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <ReferenceLine y={50} stroke="#ef4444" strokeDasharray="5 3" label={{ value: 'Pass Line', fill: '#ef4444', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '0.5rem' }} />
                  <Area type="monotone" dataKey="score" stroke="var(--primary-color)" fill="url(#liveGrad)" strokeWidth={2.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Scenario Comparison */}
      <div className="card">
        <h3 className="title-md" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Target size={20} /> Scenario Comparison
        </h3>
        <p className="text-muted" style={{ marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          See how different study habits would affect your LSTM-predicted outcome.
        </p>
        <div className="grid-4">
          {scenarios.map((sc, i) => {
            const input = [sc.attendance, sc.study_hours, sc.prev_score, sc.assignment];
            // Rough estimate score (using a simple weighted formula as a preview)
            const est = Math.min(100, Math.max(0,
              (sc.attendance * 0.3 + sc.study_hours * 0.7 + sc.prev_score * 0.7 + sc.assignment * 0.5) / 2.2
            ));
            const col = passColor(est);
            return (
              <div key={i} className="card card-sm" style={{ border: `2px solid ${i === 0 ? 'var(--primary-color)' : 'var(--border-color)'}` }}>
                <div style={{ fontWeight: 800, marginBottom: '1rem', color: i === 0 ? 'var(--primary-color)' : 'var(--text-main)' }}>
                  {i === 0 && '⭐ '}{sc.label}
                </div>
                <ScoreBar score={sc.attendance} label="📅 Attendance" color="#6366f1" />
                <ScoreBar score={(sc.study_hours / 60) * 100} label="⏱️ Study Hours" color="#10b981" />
                <ScoreBar score={sc.prev_score} label="📝 Exam Score" color="#f59e0b" />
                <ScoreBar score={sc.assignment} label="✅ Assignments" color="#ec4899" />
                <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--bg-color)', borderRadius: '0.5rem', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.75rem', fontWeight: 900, color: col }}>{Math.round(est)}%</div>
                  <div className={`badge ${passBadge(est)}`} style={{ fontSize: '0.8rem', padding: '0.2rem 0.75rem', marginTop: '0.25rem' }}>
                    {est >= 50 ? 'Pass' : 'Fail'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SimulatorPage;
