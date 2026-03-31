import React, { useState } from 'react';
import { 
  BookOpen, Globe, Heart, Users, TrendingUp, CheckCircle, 
  Lock, Star, Award, Lightbulb, Target, ChevronRight, ExternalLink
} from 'lucide-react';

// SDG 4 Sub-targets data
const SDG_TARGETS = [
  {
    id: '4.1',
    title: 'Free Quality Education',
    desc: 'Ensure all girls and boys complete free, equitable and quality primary and secondary education.',
    icon: BookOpen,
    color: '#6366f1',
    progress: 68,
    studentTip: 'Track your attendance and exam scores. Consistent attendance = quality learning.',
    resource: 'Set your attendance above 85% using the Dashboard.',
    action: 'Check your Attendance metric on the Dashboard and aim for 90%+.',
  },
  {
    id: '4.3',
    title: 'Equal Access to Higher Ed',
    desc: 'Ensure equal access for all to affordable and quality vocational and higher education.',
    icon: Globe,
    color: '#10b981',
    progress: 54,
    studentTip: 'Explore scholarships, open courseware (MIT, Coursera), and online certifications.',
    resource: 'Sites: Coursera, edX, Khan Academy, NPTEL — all free!',
    action: 'Complete 1 online course module this month alongside your current studies.',
  },
  {
    id: '4.4',
    title: 'Skills for Employment',
    desc: 'Increase the number of youth and adults who have relevant skills for employment.',
    icon: TrendingUp,
    color: '#f59e0b',
    progress: 49,
    studentTip: 'Use the What-If Simulator to identify which skills (study hours, assignments) impact your score most.',
    resource: 'Focus on Assignment quality — it reflects transferable professional skills.',
    action: 'Open the Simulator, push Study Hours to 40+ and see how your predicted score changes!',
  },
  {
    id: '4.5',
    title: 'Eliminate Disparities',
    desc: 'Eliminate gender disparities and ensure equal access for vulnerable persons to education.',
    icon: Heart,
    color: '#ec4899',
    progress: 61,
    studentTip: 'Help a peer who may be struggling. Peer tutoring improves both learners\' outcomes.',
    resource: 'Form study groups — collaborative learning closes performance gaps.',
    action: 'Share this platform with a classmate who may benefit from LSTM-based performance insights.',
  },
  {
    id: '4.6',
    title: 'Literacy & Numeracy',
    desc: 'Ensure that all youth achieve literacy and numeracy proficiency by 2030.',
    icon: Star,
    color: '#8b5cf6',
    progress: 73,
    studentTip: 'Practice problem-solving daily. Exam Score is the strongest predictor of future performance.',
    resource: 'Work through past exam papers. Increase Prev_Score in your Dashboard to 80+.',
    action: 'Dedicate 30 minutes daily to numeracy practice. Log your scores each week.',
  },
  {
    id: '4.7',
    title: 'Education for Sustainability',
    desc: 'Ensure all learners acquire knowledge and skills to promote sustainable development.',
    icon: Globe,
    color: '#06b6d4',
    progress: 42,
    studentTip: 'This very system is an example—AI in Education (AIED) supports SDG 4. Understanding it is step one.',
    resource: 'Learn about AI ethics, climate tech, or social entrepreneurship through open courses.',
    action: 'Explore one SDG-aligned project (e.g. a sustainability app, a local education drive).',
  },
];

// Quick personal goals
const SUGGESTED_GOALS = [
  { id: 1, text: 'Raise attendance above 90%', sdg: '4.1', done: false },
  { id: 2, text: 'Complete 1 online certification', sdg: '4.3', done: false },
  { id: 3, text: 'Study for 30+ hours per week', sdg: '4.4', done: false },
  { id: 4, text: 'Help a classmate with their studies', sdg: '4.5', done: false },
  { id: 5, text: 'Score 75%+ on next exam', sdg: '4.6', done: false },
  { id: 6, text: 'Learn about an SDG-aligned technology', sdg: '4.7', done: false },
];

const ResourceCard = ({ target, expanded, onToggle }) => {
  const Icon = target.icon;
  return (
    <div
      className="card"
      style={{ borderLeft: `5px solid ${target.color}`, cursor: 'pointer', transition: 'all 0.2s' }}
      onClick={onToggle}
    >
      <div className="flex-row space-between">
        <div className="flex-row gap-2">
          <div style={{ padding: '0.6rem', background: `${target.color}20`, borderRadius: '0.5rem' }}>
            <Icon size={22} style={{ color: target.color }} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.85rem', color: target.color }}>SDG 4.{target.id.split('.')[1]}</div>
            <div style={{ fontWeight: 700 }}>{target.title}</div>
          </div>
        </div>
        <div className="flex-row gap-2">
          <div style={{ fontWeight: 800, color: target.color, fontSize: '1.1rem' }}>{target.progress}%</div>
          <ChevronRight size={18} style={{ transform: expanded ? 'rotate(90deg)' : 'none', transition: '0.2s', color: 'var(--text-muted)' }} />
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: '6px', background: 'var(--border-color)', borderRadius: '3px', marginTop: '1rem', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${target.progress}%`, background: target.color, borderRadius: '3px', transition: 'width 0.8s ease' }} />
      </div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Global Progress toward 2030 target</div>

      {/* Expanded */}
      {expanded && (
        <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }} className="flex-col gap-2 animate-fade-in">
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>{target.desc}</p>

          <div style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: '0.5rem' }}>
            <div className="flex-row gap-1" style={{ marginBottom: '0.5rem' }}>
              <Lightbulb size={16} style={{ color: '#f59e0b' }} />
              <b style={{ fontSize: '0.875rem' }}>Student Tip</b>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{target.studentTip}</p>
          </div>

          <div style={{ background: `${target.color}10`, padding: '1rem', borderRadius: '0.5rem', border: `1px solid ${target.color}30` }}>
            <div className="flex-row gap-1" style={{ marginBottom: '0.5rem' }}>
              <Target size={16} style={{ color: target.color }} />
              <b style={{ fontSize: '0.875rem' }}>Your Action</b>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{target.action}</p>
          </div>
        </div>
      )}
    </div>
  );
};

const SDGPage = () => {
  const [expandedId, setExpandedId] = useState('4.1');
  const [goals, setGoals] = useState(SUGGESTED_GOALS);
  const [newGoal, setNewGoal] = useState('');

  const toggleGoal = (id) => setGoals(g => g.map(goal => goal.id === id ? { ...goal, done: !goal.done } : goal));
  const addGoal = (e) => {
    e.preventDefault();
    if (!newGoal.trim()) return;
    setGoals(g => [...g, { id: Date.now(), text: newGoal, sdg: '4.1', done: false }]);
    setNewGoal('');
  };

  const doneCount = goals.filter(g => g.done).length;
  const pct = goals.length > 0 ? Math.round((doneCount / goals.length) * 100) : 0;

  const globalAvg = Math.round(SDG_TARGETS.reduce((s, t) => s + t.progress, 0) / SDG_TARGETS.length);

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto', paddingBottom: '4rem' }}>
      {/* Hero Banner */}
      <div className="card" style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        color: 'white', marginBottom: '2rem', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: 0, right: 0, width: 300, height: 300, background: 'rgba(99,102,241,0.1)', borderRadius: '50%', transform: 'translate(80px,-80px)' }} />
        <div style={{ position: 'relative' }}>
          <div className="badge" style={{ background: 'rgba(99,102,241,0.2)', color: '#818cf8', marginBottom: '1rem', padding: '0.5rem 1rem' }}>
            🌍 UN Sustainable Development Goals
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '1rem', color: 'white' }}>
            SDG 4: Quality Education
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#94a3b8', maxWidth: 600, marginBottom: '2rem' }}>
            "Ensure inclusive and equitable quality education and promote lifelong learning opportunities for all." — UN 2030 Agenda
          </p>
          <div className="grid-4">
            {[
              { label: 'Global Progress', value: `${globalAvg}%`, color: '#6366f1' },
              { label: 'Sub-Targets', value: '10', color: '#10b981' },
              { label: 'Your Goals', value: `${doneCount}/${goals.length}`, color: '#f59e0b' },
              { label: 'Year Target', value: '2030', color: '#ec4899' },
            ].map((stat, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: stat.color }}>{stat.value}</div>
                <div style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 600, marginTop: '0.25rem' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* SDG Targets Cards */}
        <div className="flex-col gap-2">
          <h2 className="title-md">SDG 4 Key Targets</h2>
          <p className="text-muted" style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>Click any target to see how you can personally contribute and what actions you can take right now.</p>
          {SDG_TARGETS.map(t => (
            <ResourceCard
              key={t.id}
              target={t}
              expanded={expandedId === t.id}
              onToggle={() => setExpandedId(expandedId === t.id ? null : t.id)}
            />
          ))}
        </div>

        {/* Right Column */}
        <div className="flex-col gap-2">
          {/* My Personal SDG Goals */}
          <div className="card">
            <div className="flex-row space-between" style={{ marginBottom: '1rem' }}>
              <h2 className="title-md" style={{ margin: 0 }}>
                <Award size={20} style={{ marginRight: 8, verticalAlign: 'middle', color: 'var(--primary-color)' }} />
                My SDG Goals
              </h2>
              <div className="badge badge-primary" style={{ fontSize: '0.875rem' }}>{pct}% Done</div>
            </div>

            {/* Progress bar */}
            <div style={{ height: '8px', background: 'var(--border-color)', borderRadius: '4px', marginBottom: '1.5rem', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, background: 'var(--primary-color)', borderRadius: '4px', transition: 'width 0.5s ease' }} />
            </div>

            <div className="flex-col gap-1" style={{ marginBottom: '1.5rem' }}>
              {goals.map(goal => (
                <div
                  key={goal.id}
                  className="flex-row gap-2"
                  onClick={() => toggleGoal(goal.id)}
                  style={{ padding: '0.75rem', background: 'var(--bg-color)', borderRadius: '0.5rem', cursor: 'pointer', border: `1px solid ${goal.done ? 'var(--success)' : 'var(--border-color)'}`, opacity: goal.done ? 0.6 : 1 }}
                >
                  <CheckCircle size={20} style={{ color: goal.done ? 'var(--success)' : 'var(--border-color)', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, textDecoration: goal.done ? 'line-through' : 'none', fontSize: '0.9rem' }}>{goal.text}</div>
                    <div className="badge badge-primary" style={{ fontSize: '0.7rem', padding: '0.1rem 0.5rem', marginTop: '0.25rem' }}>SDG {goal.sdg}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add custom goal */}
            <form onSubmit={addGoal} className="flex-row gap-2">
              <input
                type="text"
                className="input"
                placeholder="Add a personal SDG goal..."
                value={newGoal}
                onChange={e => setNewGoal(e.target.value)}
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.25rem', flexShrink: 0 }}>+ Add</button>
            </form>
          </div>

          {/* Quick Resource Links */}
          <div className="card">
            <h2 className="title-md" style={{ marginBottom: '1rem' }}>
              <ExternalLink size={18} style={{ marginRight: 8, verticalAlign: 'middle', color: 'var(--primary-color)' }} />
              Free Learning Resources
            </h2>
            {[
              { name: 'Khan Academy', desc: 'Free world-class education for anyone', url: 'https://khanacademy.org', color: '#10b981' },
              { name: 'Coursera (Audit Free)', desc: 'University courses — audit any for free', url: 'https://coursera.org', color: '#6366f1' },
              { name: 'MIT OpenCourseWare', desc: 'Full MIT courses, free online', url: 'https://ocw.mit.edu', color: '#f59e0b' },
              { name: 'UN SDG Resources', desc: 'Official SDG 4 documentation & data', url: 'https://sdgs.un.org/goals/goal4', color: '#ec4899' },
              { name: 'NPTEL', desc: 'India\'s national online education platform', url: 'https://nptel.ac.in', color: '#06b6d4' },
            ].map((res, i) => (
              <a key={i} href={res.url} target="_blank" rel="noreferrer"
                style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem', background: 'var(--bg-color)', borderRadius: '0.5rem', marginBottom: '0.5rem', textDecoration: 'none', border: '1px solid var(--border-color)', transition: 'all 0.2s' }}
                onMouseOver={e => e.currentTarget.style.borderColor = res.color}
                onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
              >
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: res.color, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>{res.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{res.desc}</div>
                </div>
                <ExternalLink size={14} style={{ color: 'var(--text-muted)' }} />
              </a>
            ))}
          </div>

          {/* Call to Action */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(16,185,129,0.1))', border: '1px solid rgba(99,102,241,0.3)', textAlign: 'center' }}>
            <Globe size={48} style={{ color: 'var(--primary-color)', margin: '0 auto 1rem' }} />
            <h3 className="title-md">You are part of the solution</h3>
            <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Every student who uses AI-powered tools to improve performance contributes to SDG 4. Your learning journey matters globally.
            </p>
            <div className="grid-2" style={{ gap: '0.75rem' }}>
              <a href="/simulator" style={{ textDecoration: 'none' }}>
                <div className="btn btn-primary w-full">Run What-If Simulator</div>
              </a>
              <a href="/dashboard" style={{ textDecoration: 'none' }}>
                <div className="btn btn-outline w-full">Check Dashboard</div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SDGPage;
