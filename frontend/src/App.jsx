import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, ThemeProvider, useAuth } from './context/AppContext';
import './App.css';

// Components (To be created)
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import SimulatorPage from './pages/SimulatorPage';
import SDGPage from './pages/SDGPage';
import ModelComparisonPage from './pages/ModelComparisonPage';
import Sidebar from './components/Sidebar';


const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

const Layout = ({ children }) => {
  const { user } = useAuth();
  return (
    <div className="dashboard-layout">
      {user && <Sidebar />}
      <main className="main-content">{children}</main>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            
            <Route path="/dashboard" element={
              <ProtectedRoute role="student">
                <Layout><StudentDashboard /></Layout>
              </ProtectedRoute>
            } />

            <Route path="/simulator" element={
              <ProtectedRoute role="student">
                <Layout><SimulatorPage /></Layout>
              </ProtectedRoute>
            } />

            <Route path="/sdg" element={
              <ProtectedRoute role="student">
                <Layout><SDGPage /></Layout>
              </ProtectedRoute>
            } />

            <Route path="/models" element={
              <ProtectedRoute role="student">
                <Layout><ModelComparisonPage /></Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/admin" element={
              <ProtectedRoute role="admin">
                <Layout><AdminDashboard /></Layout>
              </ProtectedRoute>
            } />

          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
