import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, TrendingUp, Users, Heart, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="animate-fade-in">
      <nav className="container flex-row space-between">
        <div className="flex-row gap-1 title-md text-primary">
          <GraduationCap size={36} />
          EduPredict
        </div>
        <div className="flex-row gap-2">
          <Link to="/login" className="btn btn-outline">Login</Link>
          <Link to="/signup" className="btn btn-primary">Get Started</Link>
        </div>
      </nav>

      <header className="container" style={{ padding: '6rem 2rem' }}>
        <div className="flex-row gap-4" style={{ flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 500px' }}>
            <div className="badge badge-primary" style={{ marginBottom: '1.5rem' }}>
              <Heart size={16} /> Support SDG 4: Quality Education
            </div>
            <h1 className="title-xl">
              Predict & Improve <br /><span className="text-primary">Student Success</span>
            </h1>
            <p className="title-md text-muted" style={{ fontWeight: 'normal', marginBottom: '2.5rem' }}>
              Harness the power of AI and LSTM models to identify academic risks early. Supporting global efforts for equitable, high-quality education for all.
            </p>
            <Link to="/signup" className="btn btn-primary" style={{ fontSize: '1.25rem', padding: '1rem 2rem' }}>
              Start Predicting <ArrowRight size={20} />
            </Link>
          </div>
          
          <div style={{ flex: '1 1 400px' }}>
            <div className="card">
              <div className="flex-row space-between" style={{ marginBottom: '2rem' }}>
                <h3 className="title-md">Predictive Analysis</h3>
                <TrendingUp color="var(--success)" size={28} />
              </div>
              <div className="flex-col gap-1" style={{ marginBottom: '2rem' }}>
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} style={{ height: '1rem', background: 'var(--border-color)', borderRadius: '1rem', width: `${100 - i * 15}%` }}></div>
                ))}
              </div>
              <div style={{ padding: '1rem', background: 'var(--bg-color)', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>LSTM Model Status:</span>
                <div className="flex-row gap-1 mt-4">
                  <div style={{ width: '10px', height: '10px', background: 'var(--success)', borderRadius: '50%' }}></div>
                  <b>Active & Predicting</b>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section style={{ background: 'var(--bg-color)', padding: '6rem 0' }}>
        <div className="container text-center flex-col gap-4">
          <h2 className="title-lg">Why AI-Driven Education?</h2>
          <p className="text-muted m-auto" style={{ maxWidth: '600px', fontSize: '1.2rem', marginBottom: '3rem' }}>
            Building a future where every student gets the support they need based on data-driven interventions.
          </p>
          
          <div className="grid-3">
            <div className="card card-sm text-center">
              <div className="badge badge-primary" style={{ padding: '1rem', marginBottom: '1.5rem', borderRadius: '1rem' }}>
                <TrendingUp size={32} />
              </div>
              <h3 className="title-md">Early Risk Detection</h3>
              <p className="text-muted">Identify students likely to struggle before exams, allowing for timely tutoring and support.</p>
            </div>
            
            <div className="card card-sm text-center">
              <div className="badge badge-success" style={{ padding: '1rem', marginBottom: '1.5rem', borderRadius: '1rem' }}>
                <Users size={32} />
              </div>
              <h3 className="title-md">Personalized Mentorship</h3>
              <p className="text-muted">Help educators tailor their teaching strategies to individual student progress paths.</p>
            </div>
            
            <div className="card card-sm text-center">
              <div className="badge badge-danger" style={{ padding: '1rem', marginBottom: '1.5rem', borderRadius: '1rem' }}>
                <Heart size={32} />
              </div>
              <h3 className="title-md">Sustainable Goal 4</h3>
              <p className="text-muted">Committed to ensuring inclusive and equitable quality education and lifelong learning opportunities.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
