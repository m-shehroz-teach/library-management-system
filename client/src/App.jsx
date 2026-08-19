import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';

import Dashboard from './components/Dashboard';
import Collections from './components/Collections';
import NewAcquisitions from './components/NewAcquisitions';
import Circulation from './components/Circulation';
import Members from './components/Members';
import Reporting from './components/Reporting';

function AuthScreen({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const url = isLogin ? `${import.meta.env.VITE_API_URL}/auth/login` : `${import.meta.env.VITE_API_URL}/auth/register`;
    const payload = isLogin 
      ? { email: formData.email, password: formData.password }
      : { name: formData.name, email: formData.email, password: formData.password, role: 'Admin' };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (res.ok) {
        if (isLogin) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          onLoginSuccess(data.token, data.user);
        } else {
          // Switch to login
          setIsLogin(true);
          setError('Registration successful! Please login.');
        }
      } else {
        setError(data.message || 'Something went wrong');
      }
    } catch (err) {
      setError('Connection to backend failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-codex-bg flex items-center justify-center p-6 font-sans text-codex-text">
      <div className="border border-codex-border bg-white p-12 max-w-md w-full shadow-sm space-y-8">
        <div className="text-center">
          <h1 className="font-serif italic text-5xl tracking-tight mb-2">Codex.</h1>
          <p className="text-[10px] font-bold tracking-widest text-codex-muted uppercase">
            Library Management Gate
          </p>
        </div>

        {error && (
          <div className="text-xs text-red-700 bg-rose-50 border border-rose-200 p-3 rounded text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Full Name</label>
              <input 
                type="text" 
                required
                placeholder="Eleanor Vance"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
              />
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Email Address</label>
            <input 
              type="email" 
              required
              placeholder="librarian@codex.org"
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold tracking-widest uppercase text-codex-muted mb-2">Password</label>
            <input 
              type="password" 
              required
              placeholder="••••••••"
              value={formData.password}
              onChange={e => setFormData({ ...formData, password: e.target.value })}
              className="w-full border border-codex-border p-3 text-sm focus:outline-none focus:border-codex-gold bg-codex-bg"
            />
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-codex-text text-white text-xs font-bold tracking-widest uppercase hover:bg-codex-muted transition-colors disabled:bg-codex-muted"
          >
            {loading ? 'Authenticating...' : isLogin ? 'Access Gate' : 'Register Account'}
          </button>
        </form>

        <div className="text-center pt-4">
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="text-xs text-codex-muted hover:text-codex-text border-b border-dashed border-codex-muted hover:border-codex-text pb-0.5 transition-colors"
          >
            {isLogin ? "Need a librarian account? Register" : "Already registered? Login"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));

  const handleLoginSuccess = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const navLinkClass = ({ isActive }) =>
    `block py-1.5 text-sm font-medium transition-colors ${
      isActive ? 'text-codex-gold italic' : 'text-codex-muted hover:text-codex-text'
    }`;

  if (!token) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <Router>
      <div className="flex h-screen bg-codex-bg font-sans text-codex-text">
        
        {/* Sidebar Navigation */}
        <aside className="w-64 border-r border-codex-border flex flex-col justify-between py-10 px-8 flex-shrink-0 print:hidden">
          <div>
            <div className="mb-12">
              <h1 className="font-serif italic text-4xl tracking-tight mb-1">Codex.</h1>
              <p className="text-[10px] font-semibold tracking-widest text-codex-muted uppercase">
                Public Archive System
              </p>
            </div>

            <nav className="space-y-8">
              <div>
                <h3 className="text-[10px] font-bold tracking-widest text-codex-muted uppercase mb-4">
                  Library
                </h3>
                <ul className="space-y-2">
                  <li><NavLink to="/catalog" className={navLinkClass}>Digital Catalog</NavLink></li>
                  <li><NavLink to="/collections" className={navLinkClass}>Collections</NavLink></li>
                  <li><NavLink to="/acquisitions" className={navLinkClass}>New Acquisitions</NavLink></li>
                </ul>
              </div>

              <div>
                <h3 className="text-[10px] font-bold tracking-widest text-codex-muted uppercase mb-4">
                  Management
                </h3>
                <ul className="space-y-2">
                  <li><NavLink to="/circulation" className={navLinkClass}>Circulation</NavLink></li>
                  <li><NavLink to="/members" className={navLinkClass}>Members</NavLink></li>
                  <li><NavLink to="/reporting" className={navLinkClass}>Reporting</NavLink></li>
                </ul>
              </div>
            </nav>
          </div>

          {/* User Profile Block with Logout option */}
          <div className="pt-6 border-t border-codex-border flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-codex-text">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <p className="text-sm font-semibold">{user?.name || 'User'}</p>
                <p className="text-xs text-codex-muted">{user?.role || 'Librarian'}</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="text-[10px] font-bold tracking-widest uppercase text-red-700 hover:text-red-900 text-left w-max border-b border-red-700/30 pb-0.5 mt-2 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto print:overflow-visible">
          <div className="p-16 max-w-5xl print:p-0 print:max-w-full">
            <Routes>
              <Route path="/" element={<Navigate to="/catalog" />} />
              <Route path="/catalog" element={<Dashboard />} />
              <Route path="/collections" element={<Collections />} />
              <Route path="/acquisitions" element={<NewAcquisitions />} />
              <Route path="/circulation" element={<Circulation />} />
              <Route path="/members" element={<Members />} />
              <Route path="/reporting" element={<Reporting />} />
            </Routes>
          </div>
        </main>
        
      </div>
    </Router>
  );
}