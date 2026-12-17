import React, { useEffect, useState } from 'react';
import { apiFetch } from './config/api.js';
import { useLiveStatus } from './lib/hooks.js';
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
import Settings from './pages/Settings.jsx';
import LeadTime from './pages/LeadTime.jsx';
import Accounts from './pages/Accounts.jsx';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import LanguageSwitch from './components/LanguageSwitch.jsx';
import AssistantWidget from './components/AssistantWidget.jsx';
import Pipeline from './pages/Pipeline.jsx';
import VersionAnalysis from './pages/VersionAnalysis.jsx';
import Users from './pages/Users.jsx';
import DataSources from './pages/DataSources.jsx';
import Analytics from './pages/Analytics.jsx';
import TaskPanel from './components/TaskPanel.jsx';
import PageOverview from './components/PageOverview.jsx';
import ChangePassword from './components/ChangePassword.jsx';
import { PAGE_RESOURCE, PermissionContext } from './lib/permissions.js';
import { ReadOnlyGuard } from './components/ReadOnlyGuard.jsx';

const pages = ['dashboard', 'analytics', 'accounts', 'pipeline', 'forecast', 'orders', 'leadtime', 'offset', 'waterfall', 'analysis', 'mrp', 'boms', 'customers', 'products', 'exceptions', 'logs', 'users', 'datasources', 'settings'];
const TITLES = { dashboard: 'Dashboard', analytics: 'Analytics', accounts: 'Customer 360', pipeline: 'Pipeline', leadtime: 'Lead time', forecast: 'Forecast', orders: 'Orders', offset: 'Offset', waterfall: 'Versions & waterfall', analysis: 'Version analysis', mrp: 'Material forecast', boms: 'BOM', customers: 'Customers', products: 'Products', exceptions: 'Exceptions', logs: 'Audit logs', users: 'User accounts', datasources: 'Data sources', settings: 'Settings' };

function getRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return pages.includes(hash) ? hash : 'dashboard';
}
const allowed = (page, permissions) => !PAGE_RESOURCE[page] || (permissions[PAGE_RESOURCE[page]] || '').includes('r');

const LIVE_LABEL = { live: 'Live', connecting: 'Connecting…', offline: 'Reconnecting…', idle: '' };
function LiveBadge() {
  const s = useLiveStatus();
  return s === 'idle' ? null : <span className={`live live-${s}`} title="Charts and comparisons update automatically when data changes">● {LIVE_LABEL[s]}</span>;
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('df_token'));
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('df_user') || 'null'));
  const [route, setRoute] = useState(getRoute);
  const [me, setMe] = useState(null); // { permissions, restricted, ... } from the server; what this account may open
  const [meError, setMeError] = useState('');

  useEffect(() => {
    const onHash = () => setRoute(getRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const expired = () => { setToken(null); setUser(null); setMe(null); };
    window.addEventListener('df-auth-expired', expired);
    return () => window.removeEventListener('df-auth-expired', expired);
  }, []);

  useEffect(() => {
    if (!token) return undefined;
    let alive = true;
    apiFetch('/api/auth/me').then((m) => { if (alive) { setMe(m); setUser((u) => ({ ...u, ...m.user })); } }).catch((e) => alive && setMeError(e.message));
    return () => { alive = false; };
  }, [token]);

  const logout = () => {
    localStorage.removeItem('df_token');
    localStorage.removeItem('df_user');
    navigator.serviceWorker?.controller?.postMessage('clear-api-cache');
    setToken(null);
    setUser(null);
    setMe(null);
    setMeError('');
  };

  if (!token) return <Login onLogin={(nextToken, nextUser) => { localStorage.setItem('df_token', nextToken); localStorage.setItem('df_user', JSON.stringify(nextUser)); setToken(nextToken); setUser(nextUser); }} />;

  if (!me) return <div className="login-page"><div className="login-card">{meError ? <><div className="error">{meError}</div><button onClick={logout}>Sign out</button></> : 'Loading…'}</div></div>;
  if (me.user.mustChange) return <div className="login-page"><ChangePassword forced onChanged={(t, u) => { setToken(t); setUser(u); setMe({ ...me, user: { ...me.user, mustChange: false } }); }} /></div>;
  const perms = me.permissions;
  const visible = pages.filter((p) => allowed(p, perms));
  const current = allowed(route, perms) ? route : visible[0] || 'settings';
  const readOnly = !!PAGE_RESOURCE[current] && !(perms[PAGE_RESOURCE[current]] || '').includes('w');

  return (
    <PermissionContext.Provider value={{ permissions: perms, restricted: me.restricted, user: me.user }}>
    <div className="shell">
      <aside>
        <div className="brand">DF<span>MS</span></div>
        <nav>
          {visible.map((page) => <a key={page} className={current === page ? 'active' : ''} href={`#/${page}`}>{TITLES[page]}</a>)}
        </nav>
        <button className="logout" onClick={logout}>Sign out</button>
      </aside>
      <main>
        <header><div><small>Dynamic Forecast</small><h1>{TITLES[current]}</h1></div><div className="header-right"><LanguageSwitch /><LiveBadge /><div className="avatar" title={`${user?.displayName || user?.username} · ${me.user.role}`}>{user?.username?.[0]?.toUpperCase() || 'U'}</div></div></header>
        {readOnly && <div className="readonly-note">Read-only access: your role can view this page but not change it.</div>}
        <ErrorBoundary key={current}>
        <ReadOnlyGuard key={current} readOnly={readOnly}>
        {current !== 'dashboard' && current !== 'users' && current !== 'settings' && current !== 'logs' && <PageOverview page={current} />}
        {current === 'dashboard' && <Dashboard />}
        {current === 'accounts' && <Accounts />}
        {current === 'analysis' && <VersionAnalysis />}
        {current === 'pipeline' && <Pipeline />}
        {current === 'leadtime' && <LeadTime />}
        {current === 'forecast' && <Forecast />}
        {current === 'customers' && <Customers user={user} />}
        {current === 'orders' && <Orders />}
        {current === 'offset' && <Offset />}
        {current === 'waterfall' && <Waterfall />}
        {current === 'mrp' && <Mrp />}
        {current === 'boms' && <Boms />}
        {current === 'exceptions' && <Exceptions />}
        {current === 'products' && <Products />}
        {current === 'logs' && <AuditLogs />}
        {current === 'users' && <Users user={user} />}
        {current === 'datasources' && <DataSources />}
        {current === 'analytics' && <Analytics />}
        {current === 'settings' && <Settings user={user} />}
        </ReadOnlyGuard>
        </ErrorBoundary>
      </main>
      {perms.crm && <ErrorBoundary><TaskPanel /></ErrorBoundary>}
      {perms.analytics && <ErrorBoundary><AssistantWidget /></ErrorBoundary>}
    </div>
    </PermissionContext.Provider>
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

  return <div className="login-page"><form className="login-card" onSubmit={submit}><div style={{ float: 'right' }}><LanguageSwitch /></div><div className="brand">DF<span>MS</span></div><h2>Welcome back</h2><p>Sign in to Dynamic Forecast Management.</p><label>Username<input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required /></label><label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></label>{error && <div className="error">{error}</div>}<button disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button></form></div>;
}
