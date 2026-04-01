import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AppContext';
import { Brain, CheckCircle, AlertTriangle, TrendingUp, Info, BarChart2 } from 'lucide-react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, Cell
} from 'recharts';

// --- Sub-components ---

const ScoreGauge = ({ score }) => {
  const capped = Math.min(100, Math.max(0, score));
  const color = capped >= 70 ? '#10b981' : capped >= 50 ? '#f59e0b' : '#ef4444';
  const r = 80;
  const circumference = Math.PI * r; // half circle
  const offset = circumference * (1 - capped / 100);

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width="200" height="120" viewBox="0 0 200 110">
        {/* Background arc */}
        <path d={`M 10 100 A ${r} ${r} 0 0 1 190 100`} fill="none" stroke="var(--border-color)" strokeWidth="16" strokeLinecap="round" />
        {/* Foreground arc */}
        <path
          d={`M 10 100 A ${r} ${r} 0 0 1 190 100`}
          fill="none" stroke={color} strokeWidth="16" strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
        <text x="100" y="88" textAnchor="middle" fill={color} fontSize="30" fontWeight="900">
          {Math.round(capped)}%
        </text>
        <text x="100" y="108" textAnchor="middle" fill="var(--text-muted)" fontSize="11">
          Predicted Score
        </text>
      </svg>
    </div>
  );
};

const StudentDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState('');

  const [semesters, setSemesters] = useState([
    { attendance: 85, study_hours: 20, prev_score: 75, assignment: 80 },
    { attendance: 88, study_hours: 25, prev_score: 80, assignment: 85 },
    { attendance: 90, study_hours: 30, prev_score: 82, assignment: 88 },
    { attendance: 92, study_hours: 35, prev_score: 85, assignment: 90 },
  ]);

  const handleInputChange = (index, field, value) => {
    const updated = [...semesters];
    updated[index][field] = parseFloat(value) || 0;
    setSemesters(updated);
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setPrediction(null);
    try {
      const token = localStorage.getItem('token');
      const history = semesters.map(s => [s.attendance, s.study_hours, s.prev_score, s.assignment]);
      const response = await axios.post('http://13.60.63.146:8000/predict',
        { history }, { headers: { Authorization: `Bearer ${token}` } }
      );
      setPrediction(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Model prediction failed.');
    } finally {
      setLoading(false);
    }
  };

  // --- Chart Data Prep ---
  const lineChartData = semesters.map((s, i) => ({
    name: `Sem ${i + 1}`,
    Attendance: s.attendance,
    Study_Hours: s.study_hours,
    Exam_Score: s.prev_score,
    Assignments: s.assignment,
  }));

  const avgSem = {
    attendance: semesters.reduce((a, s) => a + s.attendance, 0) / 4,
    study_hours: semesters.reduce((a, s) => a + s.study_hours, 0) / 4,
    prev_score: semesters.reduce((a, s) => a + s.prev_score, 0) / 4,
    assignment: semesters.reduce((a, s) => a + s.assignment, 0) / 4,
  };

  const radarData = [
    { subject: 'Attendance', value: avgSem.attendance, fullMark: 100 },
    { subject: 'Study Hrs', value: Math.min(100, (avgSem.study_hours / 60) * 100), fullMark: 100 },
    { subject: 'Exam Score', value: avgSem.prev_score, fullMark: 100 },
    { subject: 'Assignments', value: avgSem.assignment, fullMark: 100 },
  ];

  const barData = [
    { name: 'Attendance', value: Math.round(avgSem.attendance), color: '#6366f1' },
    { name: 'Study Hrs', value: Math.round(avgSem.study_hours), color: '#10b981' },
    { name: 'Exam Score', value: Math.round(avgSem.prev_score), color: '#f59e0b' },
    { name: 'Assignments', value: Math.round(avgSem.assignment), color: '#ec4899' },
  ];

  const tooltipStyle = { background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '0.5rem' };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto', paddingBottom: '3rem' }}>
      <header className="flex-row space-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="title-lg">Performance Predictor</h1>
          <p className="text-muted">LSTM Deep Learning Model — Enter 4 semesters of data</p>
        </div>
        <div className="badge badge-primary">
          <Info size={16} /> SDG 4: Quality Education
        </div>
      </header>

      {/* Top Row: Form + Charts */}
      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        {/* Input Form */}
        <form onSubmit={handlePredict} className="card flex-col gap-2">
          {semesters.map((sem, idx) => (
            <div key={idx} style={{ padding: '1.25rem', background: 'var(--bg-color)', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--primary-color)' }}>
                Semester {idx + 1}
              </h3>
              <div className="grid-4">
                {[['attendance', 'Attendance', 0, 100], ['study_hours', 'Study Hours', 0, 60], ['prev_score', 'Exam Score', 0, 100], ['assignment', 'Assignment %', 0, 100]].map(([field, label, min, max]) => (
                  <div className="input-group" key={field}>
                    <label>{label}</label>
                    <input type="number" className="input" min={min} max={max} value={sem[field]} onChange={(e) => handleInputChange(idx, field, e.target.value)} required />
                  </div>
                ))}
              </div>
            </div>
          ))}

          <button type="submit" disabled={loading} className="btn btn-primary w-full mt-4" style={{ padding: '1.1rem', fontSize: '1.1rem' }}>
            {loading ? 'Analyzing...' : <><Brain size={22} /> Run LSTM Prediction</>}
          </button>
        </form>

        {/* Right Panel: Charts + Result */}
        <div className="flex-col gap-2">
          {/* Semester Trend Chart */}
          <div className="card">
            <h3 className="title-md" style={{ marginBottom: '1rem', fontSize: '1rem' }}>
              <TrendingUp size={18} style={{ marginRight: 6, verticalAlign: 'middle' }} />
              Semester Performance Trend
            </h3>
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="Attendance" stroke="#6366f1" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Exam_Score" stroke="#f59e0b" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Assignments" stroke="#ec4899" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Average Stats Bar Chart */}
          <div className="card">
            <h3 className="title-md" style={{ marginBottom: '1rem', fontSize: '1rem' }}>
              <BarChart2 size={18} style={{ marginRight: 6, verticalAlign: 'middle' }} />
              Average Metrics (All Semesters)
            </h3>
            <div style={{ height: 160 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 105]} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {barData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Radar + Prediction Result */}
      <div className="grid-2">
        {/* Radar Chart */}
        <div className="card text-center">
          <h3 className="title-md" style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Competency Radar</h3>
          <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>Average across all semesters</p>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border-color)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                <Radar name="You" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} strokeWidth={2} />
                <Tooltip contentStyle={tooltipStyle} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Prediction Result */}
        <div className="card flex-col justify-center gap-2" style={{ background: 'var(--bg-color)', minHeight: 300 }}>
          {!prediction && !error && !loading && (
            <div className="text-center flex-col gap-1 m-auto" style={{ opacity: 0.6 }}>
              <Brain size={56} className="m-auto text-muted" />
              <h3 className="title-md">Awaiting Prediction</h3>
              <p className="text-muted">Fill in your semester data and click <b>Run LSTM Prediction</b></p>
            </div>
          )}

          {loading && (
            <div className="text-center m-auto">
              <div style={{ fontSize: '1.2rem', color: 'var(--primary-color)', fontWeight: 700 }}>Analyzing performance patterns...</div>
            </div>
          )}

          {error && (
            <div className="badge badge-danger flex-col align-start text-left w-full" style={{ padding: '1.5rem', borderRadius: '1rem' }}>
              <div className="flex-row gap-1"><AlertTriangle size={24} /> <b>Inference Error</b></div>
              <p style={{ marginTop: '0.5rem' }}>{error}</p>
            </div>
          )}

          {prediction && (
            <div className="flex-col gap-2 w-full animate-fade-in">
              <ScoreGauge score={prediction.predicted_score} />

              <div className="card" style={{ background: 'var(--surface-color)', textAlign: 'center', padding: '1rem' }}>
                <span className={`badge ${prediction.predicted_status === 'Pass' ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '1rem', padding: '0.5rem 2rem' }}>
                  {prediction.predicted_status === 'Pass' ? '✅ PASS' : '⚠️ AT RISK'}
                </span>
              </div>

              <div className="card-sm" style={{ border: '1px solid var(--border-color)', borderRadius: '0.5rem' }}>
                <h4 className="flex-row gap-1 title-md" style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>
                  <CheckCircle size={16} color="var(--success)" /> AI Recommendations
                </h4>
                <ul style={{ marginLeft: '1.25rem', color: 'var(--text-muted)', fontSize: '0.9rem' }} className="flex-col gap-1">
                  {prediction.predicted_score < 50
                    ? <><li>Significantly increase study hours (aim for 30+ hrs/week)</li><li>Raise attendance above 80% immediately</li><li>Seek tutoring support for exam preparation</li></>
                    : prediction.predicted_score < 75
                    ? <><li>You're on track — focus on Assignment completion</li><li>Maintain Attendance above 85%</li><li>Review weak subject areas before finals</li></>
                    : <><li>Excellent momentum — maintain consistency</li><li>Mentor peers who may be struggling</li><li>Keep Assignment quality high in final semester</li></>
                  }
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
