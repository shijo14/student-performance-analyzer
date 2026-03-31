import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, GraduationCap, Users, LogOut, Sun, Moon, Sliders, Globe, BarChart2 } from 'lucide-react';
import { useAuth, useTheme } from '../context/AppContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <GraduationCap size={32} />
        EduPredict
      </div>

      <nav className="flex-col gap-1" style={{ flex: 1 }}>
        {user?.role === 'student' ? (
          <>
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={20} />
              Dashboard
            </NavLink>
            <NavLink to="/simulator" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Sliders size={20} />
              What-If Simulator
            </NavLink>
            <NavLink to="/sdg" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Globe size={20} />
              SDG 4 Goals
            </NavLink>
            <NavLink to="/models" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <BarChart2 size={20} />
              Model Comparison
            </NavLink>
          </>
        ) : (
          <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Users size={20} />
            Admin Panel
          </NavLink>
        )}
      </nav>

      <div className="flex-col gap-1" style={{ paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
        <button className="btn btn-outline w-full flex-row" style={{ justifyContent: 'flex-start' }} onClick={toggleTheme}>
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
        </button>
        <button className="btn btn-danger w-full flex-row" style={{ justifyContent: 'flex-start' }} onClick={handleLogout}>
          <LogOut size={20} />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
