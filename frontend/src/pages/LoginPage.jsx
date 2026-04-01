import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AppContext';
import { LogIn, GraduationCap, AlertCircle, Brain, TrendingUp, Users, Globe } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await axios.post('http://13.60.63.146:8000/login', { email, password });
      login(response.data.user, response.data.access_token);
      navigate(response.data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError('Invalid email or password');
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Left Branding Panel */}
      <div style={{
        flex: '0 0 420px', background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        color: 'white', padding: '3rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -60, right: -60, width: 250, height: 250, background: 'rgba(99,102,241,0.1)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: -80, left: -40, width: 300, height: 300, background: 'rgba(16,185,129,0.08)', borderRadius: '50%' }} />

        <div style={{ position: 'relative' }}>
          <div className="flex-row gap-1" style={{ marginBottom: '3rem' }}>
            <GraduationCap size={36} style={{ color: '#818cf8' }} />
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white' }}>EduPredict</span>
          </div>

          <h2 style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '1rem', color: 'white' }}>
            Predict & Improve<br /><span style={{ color: '#818cf8' }}>Student Success</span>
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: 1.6 }}>
            Powered by LSTM deep learning to identify academic risks early and support equitable quality education.
          </p>
        </div>

        <div className="flex-col gap-2" style={{ position: 'relative' }}>
          {[
            { icon: Brain, text: 'LSTM-powered predictions', color: '#6366f1' },
            { icon: TrendingUp, text: 'Real-time performance analytics', color: '#10b981' },
            { icon: Users, text: 'What-If scenario simulator', color: '#f59e0b' },
            { icon: Globe, text: 'Supporting SDG 4', color: '#ec4899' },
          ].map((item, i) => (
            <div key={i} className="flex-row gap-2" style={{ opacity: 0.9 }}>
              <div style={{ padding: '0.5rem', background: `${item.color}20`, borderRadius: '0.5rem' }}>
                <item.icon size={18} style={{ color: item.color }} />
              </div>
              <span style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Form Panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div className="animate-fade-in" style={{ width: '100%', maxWidth: '420px' }}>
          <div style={{ marginBottom: '2.5rem' }}>
            <h2 className="title-lg">Welcome Back</h2>
            <p className="text-muted">Sign in to your EduPredict account</p>
          </div>

          {error && (
            <div className="badge badge-danger w-full" style={{ marginBottom: '1.5rem', padding: '1rem', borderRadius: '0.5rem' }}>
              <AlertCircle size={20} /> <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="input-group">
              <label>Email Address</label>
              <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="input-group" style={{ marginBottom: '2rem' }}>
              <label>Password</label>
              <input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary w-full" style={{ padding: '1rem', fontSize: '1.1rem' }}>
              <LogIn size={20} /> Sign In
            </button>
          </form>

          <p className="text-center mt-4 text-muted">
            Don't have an account? <Link to="/signup" className="text-primary" style={{ fontWeight: 'bold' }}>Sign up</Link>
          </p>

          <div style={{ marginTop: '2rem', padding: '1rem', background: 'var(--bg-color)', borderRadius: '0.5rem', textAlign: 'center', border: '1px solid var(--border-color)' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <b>Demo Admin:</b> admin@example.com / admin123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
