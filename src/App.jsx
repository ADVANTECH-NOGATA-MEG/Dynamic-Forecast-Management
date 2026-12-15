import React, { useEffect, useState } from 'react';
import { apiFetch } from './config/api.js';
import Dashboard from './pages/Dashboard.jsx';
import Forecast from './pages/Forecast.jsx';
import Customers from './pages/Customers.jsx';
import Products from './pages/Products.jsx';
import AuditLogs from './pages/AuditLogs.jsx';
import Offset from './pages/Offset.jsx';
import Waterfall from './pages/Waterfall.jsx';
import Mrp from './pages/Mrp.jsx';
import Orders from './pages/Orders.jsx';
import Boms from './pages/Boms.jsx';
import Exceptions from './pages/Exceptions.jsx';

const pages = ['dashboard', 'forecast', 'orders', 'offset', 'waterfall', 'mrp', 'boms', 'customers', 'products', 'exceptions', 'logs'];
const TITLES = { dashboard: 'Dashboard', forecast: 'Forecast', orders: 'Orders', offset: 'Offset', waterfall: 'Versions & waterfall', mrp: 'Material forecast', boms: 'BOM', customers: 'Customers', products: 'Products', exceptions: 'Exceptions', logs: 'Audit logs' };

function getRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return pages.includes(hash) ? hash : 'dashboard';
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('df_token'));
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('df_user') || 'null'));
  const [route, setRoute] = useState(getRoute);

  useEffect(() => {
    const onHash = () => setRoute(getRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const logout = () => {
    localStorage.removeItem('df_token');
    localStorage.removeItem('df_user');
    navigator.serviceWorker?.controller?.postMessage('clear-api-cache');
    setToken(null);
    setUser(null);
  };

  if (!token) return <Login onLogin={(nextToken, nextUser) => { localStorage.setItem('df_token', nextToken); localStorage.setItem('df_user', JSON.stringify(nextUser)); setToken(nextToken); setUser(nextUser); }} />;

  return (
    <div className="shell">
      <aside>
        <div className="brand">DF<span>MS</span></div>
        <nav>
          {pages.map((page) => <a key={page} className={route === page ? 'active' : ''} href={`#/${page}`}>{TITLES[page]}</a>)}
        </nav>
        <button className="logout" onClick={logout}>Sign out</button>
      </aside>
      <main>
        <header><div><small>Dynamic Forecast</small><h1>{TITLES[route]}</h1></div><div className="avatar">{user?.username?.[0]?.toUpperCase() || 'U'}</div></header>
        {route === 'dashboard' && <Dashboard />}
        {route === 'forecast' && <Forecast />}
        {route === 'customers' && <Customers user={user} />}
        {route === 'orders' && <Orders />}
        {route === 'offset' && <Offset />}
        {route === 'waterfall' && <Waterfall />}
        {route === 'mrp' && <Mrp />}
        {route === 'boms' && <Boms />}
        {route === 'exceptions' && <Exceptions />}
        {route === 'products' && <Products />}
        {route === 'logs' && <AuditLogs />}
      </main>
    </div>
  );
}

function Login({ onLogin }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true); setError('');
    try {
      const result = await apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
      onLogin(result.token, result.user);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return <div className="login-page"><form className="login-card" onSubmit={submit}><div className="brand">DF<span>MS</span></div><h2>Welcome back</h2><p>Sign in to Dynamic Forecast Management.</p><label>Username<input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required /></label><label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></label>{error && <div className="error">{error}</div>}<button disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button></form></div>;
}
