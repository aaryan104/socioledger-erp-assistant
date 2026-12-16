import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Bell,
  Boxes,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock3,
  Gem,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import { apiCall, formatDate, money } from './lib/api';
import Jewel3DScene from './components/Jewel3DScene';
import { PageTransition3D, StatusBadge, TiltCard3D } from './components/Motion3D';
import LoginView from './components/LoginView';
import FloatingAIChat from './components/FloatingAIChat';
import {
  InventorySection,
  NewRequestSection,
  OrdersSection,
  PanelHead,
  PaymentsSection,
  RequestList,
} from './components/AppViews';
import { CashflowChart } from './components/AnalyticsCharts';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('sl_token') || '');
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('sl_user') || 'null')
  );
  const [page, setPage] = useState(() => {
    const saved = JSON.parse(localStorage.getItem('sl_user') || 'null');
    return saved?.role === 'customer' ? 'orders' : 'dashboard';
  });
  const [dashboard, setDashboard] = useState(null);
  const [orders, setOrders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('sl_dark') === '1');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const [query, setQuery] = useState('');
  const [aiOpen, setAiOpen] = useState(false);
  const [asking, setAsking] = useState(false);

  const welcomeForUser = (u) => ({
    role: 'assistant',
    text:
      u?.role === 'owner'
        ? 'Namaste! I am your Owner ERP Bot. Ask about 22K/18K stock, pending or delayed orders, branch inventory, and customer balances—or pick a prompt from Owner Quick Questions.'
        : `Namaste ${u?.name?.split(' ')[0] || 'there'}! I am your private Jewellery Order Bot. Ask about your orders, karigar stages, balances, or change requests—or pick a prompt from Client Quick Questions.`,
  });

  const [chatsByUser, setChatsByUser] = useState(() => {
    const saved = JSON.parse(localStorage.getItem('sl_user') || 'null');
    return saved ? { [saved.email]: [welcomeForUser(saved)] } : {};
  });

  const chat = useMemo(() => {
    if (!user?.email) return [];
    return chatsByUser[user.email] || [welcomeForUser(user)];
  }, [chatsByUser, user]);

  const setChatForUser = (email, updater) => {
    setChatsByUser((prev) => {
      const current = prev[email] || [welcomeForUser(user)];
      return { ...prev, [email]: updater(current) };
    });
  };

  const [oldRequirement, setOldRequirement] = useState('');
  const [requestText, setRequestText] = useState('');
  const [selectedOrder, setSelectedOrder] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('sl_dark', dark ? '1' : '0');
  }, [dark]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  function logout() {
    localStorage.removeItem('sl_token');
    localStorage.removeItem('sl_user');
    setToken('');
    setUser(null);
    setDashboard(null);
    setOrders([]);
    setRequests([]);
    setChatsByUser({});
    setOldRequirement('');
    setRequestText('');
    setSelectedOrder('');
    setQuery('');
    setAiOpen(false);
    setPage('dashboard');
    setMobileMoreOpen(false);
    setNotifOpen(false);
  }

  async function refresh(t = token, u = user) {
    if (!t) return;
    setLoading(true);
    setError('');
    try {
      const [o, r] = await Promise.all([
        apiCall('/orders', t),
        apiCall('/requests', t),
      ]);
      setOrders(o);
      setRequests(r);
      if (o.length && (!selectedOrder || !o.some((x) => x.order_code === selectedOrder))) {
        const preferred = o.find((x) => x.status === 'In Production') || o[0];
        setSelectedOrder(preferred.order_code);
        setOldRequirement(`${preferred.item_name} (${preferred.purity} · ${preferred.stage})`);
      }
      if (u?.role === 'owner') {
        setDashboard(await apiCall('/dashboard', t));
      }
    } catch (e) {
      setError(e.message);
      if (e.message.toLowerCase().includes('session')) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token && user) {
      refresh(token, user);
    }
  }, []);

  async function login(email, password) {
    setError('');
    try {
      const d = await apiCall('/auth/login', null, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('sl_token', d.access_token);
      localStorage.setItem('sl_user', JSON.stringify(d.user));
      setToken(d.access_token);
      setUser(d.user);
      setChatsByUser({ [d.user.email]: [welcomeForUser(d.user)] });
      setQuery('');
      setAiOpen(false);
      setPage(d.user.role === 'owner' ? 'dashboard' : 'orders');
      await refresh(d.access_token, d.user);
      notify('Welcome, ' + d.user.name);
    } catch (e) {
      setError(e.message);
    }
  }

  async function ask(e) {
    e?.preventDefault();
    if (!query.trim() || asking || !user?.email) return;
    const q = query.trim();
    const userEmail = user.email;
    const historyPayload = chat.slice(-6).map((m) => ({ role: m.role, text: m.text }));
    setQuery('');
    setChatForUser(userEmail, (c) => [...c, { role: 'user', text: q }]);
    setAsking(true);
    try {
      const r = await apiCall('/assistant/ask', token, {
        method: 'POST',
        body: JSON.stringify({ question: q, history: historyPayload }),
      });
      setChatForUser(userEmail, (c) => [
        ...c,
        {
          role: 'assistant',
          text: r.answer,
          meta: r.ai_used ? 'Live AI response' : 'Demo rules response',
        },
      ]);
    } catch (err) {
      setChatForUser(userEmail, (c) => [...c, { role: 'assistant', text: err.message }]);
    } finally {
      setAsking(false);
    }
  }

  async function submitRequest(e) {
    e.preventDefault();
    try {
      await apiCall('/requests', token, {
        method: 'POST',
        body: JSON.stringify({
          order_code: selectedOrder,
          old_requirement: oldRequirement,
          new_requirement: requestText,
          request_text: requestText,
        }),
      });
      setRequestText('');
      await refresh();
      notify('Change request submitted with Old vs New summary for owner review.');
    } catch (err) {
      notify(err.message);
    }
  }

  async function decide(id, decision) {
    try {
      await apiCall('/requests/' + id, token, {
        method: 'PATCH',
        body: JSON.stringify({ decision, note: 'Reviewed in concept demo' }),
      });
      await refresh();
      notify('Request ' + decision.toLowerCase());
    } catch (err) {
      notify(err.message);
    }
  }

  const owner = user?.role === 'owner';
  const pendingCount = useMemo(
    () => requests.filter((r) => r.status === 'Pending Review').length,
    [requests]
  );

  const navItems = useMemo(
    () =>
      owner
        ? [
            { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
            { id: 'inventory', label: 'Inventory', icon: Boxes },
            { id: 'orders', label: 'Orders', icon: ClipboardList },
            { id: 'payments', label: 'Payments', icon: Wallet },
            { id: 'requests', label: 'Requests', icon: RefreshCw, badge: pendingCount },
          ]
        : [
            { id: 'orders', label: 'My Orders', icon: ClipboardList },
            { id: 'new-request', label: 'New Req', icon: Plus },
            { id: 'requests', label: 'Requests', icon: Clock3 },
          ],
    [owner, pendingCount]
  );

  const mobilePrimaryTabs = useMemo(
    () =>
      owner
        ? [
            { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
            { id: 'orders', label: 'Orders', icon: ClipboardList },
            { id: 'requests', label: 'Requests', icon: RefreshCw, badge: pendingCount },
          ]
        : navItems,
    [owner, pendingCount, navItems]
  );

  if (!token || !user) {
    return (
      <LoginView
        onLogin={login}
        error={error}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
      />
    );
  }

  const stats = dashboard?.stats || {};
  const activeNav = navItems.find((n) => n.id === page) || navItems[0];
  const alertCount = (dashboard?.alerts?.length || 0) + (owner ? pendingCount : 0);

  const formattedDate = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const formattedTime = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const hour = now.getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="mesh-bg min-h-screen bg-background text-ink transition-colors duration-300 dark:bg-[#090d16] dark:text-slate-100">
      <div className="flex min-h-screen">
        {/* Desktop Glass Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-900/8 bg-white/75 px-4 py-6 backdrop-blur-xl md:flex dark:border-white/10 dark:bg-slate-950/75">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/40 bg-gradient-to-br from-amber-100 to-amber-200/70 text-gold-deep shadow-sm dark:from-amber-500/20 dark:to-amber-600/10 dark:text-gold-bright">
              <Gem size={20} />
            </div>
            <div>
              <div className="font-display text-base font-extrabold tracking-tight">
                SocioLedger
              </div>
              <div className="text-[9px] font-bold tracking-[0.18em] text-ink-muted uppercase dark:text-slate-400">
                Jewellery ERP
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-xl border border-gold/30 bg-amber-500/10 px-3 py-2 text-[10px] font-bold tracking-wider text-gold-deep uppercase dark:text-gold-bright">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            Unofficial Concept Demo
          </div>

          <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-slate-900/8 bg-white/80 p-2.5 dark:border-white/10 dark:bg-slate-900/60">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-obsidian text-xs font-extrabold text-gold-bright">
              S
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-bold">Shree Jewels</div>
              <div className="truncate text-[10px] text-ink-muted dark:text-slate-400">
                Surat · Main Branch
              </div>
            </div>
            <ChevronDown size={14} className="text-ink-muted" />
          </div>

          <div className="mt-6 mb-2 px-2 text-[10px] font-bold tracking-[0.16em] text-ink-muted uppercase dark:text-slate-500">
            Workspace
          </div>

          <nav className="flex-1 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPage(item.id)}
                  className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                    active
                      ? 'text-obsidian dark:text-obsidian'
                      : 'text-ink-muted hover:bg-slate-900/5 hover:text-ink dark:text-slate-300 dark:hover:bg-white/5'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="desktopNavPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="gold-cta absolute inset-0 rounded-xl"
                    />
                  )}
                  <Icon size={17} className="relative z-10" />
                  <span className="relative z-10 flex-1">{item.label}</span>
                  {item.badge > 0 && (
                    <span className="relative z-10 rounded-full bg-obsidian px-2 py-0.5 text-[10px] font-bold text-gold-bright">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto space-y-3 pt-4">
            <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-emerald-800 dark:text-emerald-300">
              <ShieldCheck size={17} className="shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-bold">Role-based demo</div>
                <div className="truncate text-[10px] opacity-80">
                  Sample data · Isolated
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-2.5 rounded-xl border border-slate-900/8 bg-white/80 p-2.5 text-left transition hover:border-rose-500/35 hover:bg-rose-500/5 dark:border-white/10 dark:bg-slate-900/70"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/20 text-xs font-bold text-gold-deep dark:text-gold-bright">
                {user.name[0]}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-bold">{user.name}</div>
                <div className="truncate text-[10px] text-ink-muted dark:text-slate-400">
                  {owner ? 'Owner' : 'Customer'} · Sign out
                </div>
              </div>
              <LogOut size={15} className="text-ink-muted" />
            </button>
          </div>
        </aside>

        {/* Main SaaS Content Area */}
        <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
          {/* Sticky Topbar (Desktop + Mobile) */}
          <header className="sticky top-0 z-40 border-b border-slate-900/8 bg-white/80 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8 dark:border-white/10 dark:bg-slate-950/80">
            <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
              {/* Mobile Brand + Desktop Breadcrumb */}
              <div className="flex items-center gap-2.5 md:hidden">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold/40 bg-amber-500/15 text-gold-deep dark:text-gold-bright">
                  <Gem size={18} />
                </div>
                <div>
                  <div className="font-display text-sm font-extrabold leading-tight">
                    SocioLedger
                  </div>
                  <div className="text-[10px] font-medium text-ink-muted dark:text-slate-400">
                    Shree Jewels · {activeNav.label}
                  </div>
                </div>
              </div>

              <div className="hidden items-center gap-2 text-xs text-ink-muted md:flex dark:text-slate-400">
                <span>Workspace</span>
                <span>/</span>
                <span className="font-bold text-ink dark:text-white">
                  {activeNav.label}
                </span>
              </div>

              {/* Search + Actions */}
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="hidden items-center gap-2 rounded-xl border border-slate-900/10 bg-white/90 px-3 py-2 sm:flex sm:w-56 lg:w-72 dark:border-white/10 dark:bg-slate-900/80">
                  <Search size={15} className="text-ink-muted" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search orders, items..."
                    className="w-full bg-transparent text-xs outline-none"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      className="text-ink-muted hover:text-ink"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => refresh()}
                  aria-label="Refresh demo data"
                  className="glass-card flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted transition hover:text-gold-deep dark:text-slate-300"
                >
                  <RefreshCw size={16} className={loading ? 'animate-spin text-gold' : ''} />
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((v) => !v)}
                    aria-label="Notifications"
                    className="glass-card relative flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted transition hover:text-gold-deep dark:text-slate-300"
                  >
                    <Bell size={16} />
                    {alertCount > 0 && (
                      <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gold" />
                    )}
                  </button>

                  <AnimatePresence>
                    {notifOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        className="glass-nav absolute right-0 mt-2 w-72 rounded-2xl p-4 z-50"
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <span className="font-display text-xs font-bold">
                            Alerts & Updates
                          </span>
                          <button
                            type="button"
                            onClick={() => setNotifOpen(false)}
                            className="text-ink-muted"
                          >
                            <X size={14} />
                          </button>
                        </div>
                        <div className="space-y-2 text-xs">
                          {(dashboard?.alerts || []).map((a) => (
                            <div
                              key={a.id}
                              className="rounded-xl bg-rose-500/10 p-2.5 text-rose-800 dark:text-rose-300"
                            >
                              <b>{a.order_code}</b> · {a.item_name} overdue ({formatDate(a.due_date)})
                            </div>
                          ))}
                          {owner && pendingCount > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setPage('requests');
                                setNotifOpen(false);
                              }}
                              className="w-full rounded-xl bg-amber-500/15 p-2.5 text-left font-semibold text-gold-deep dark:text-gold-bright"
                            >
                              {pendingCount} customer change request(s) awaiting approval
                            </button>
                          )}
                          {alertCount === 0 && (
                            <div className="py-2 text-ink-muted dark:text-slate-400">
                              All demo workflows up to date.
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  type="button"
                  onClick={() => setDark((d) => !d)}
                  aria-label="Toggle dark mode"
                  className="glass-card flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted transition hover:text-gold-deep dark:text-slate-300"
                >
                  {dark ? <Sun size={16} /> : <Moon size={16} />}
                </button>

                <button
                  type="button"
                  onClick={() => (owner ? setMobileMoreOpen(true) : logout())}
                  className="flex items-center gap-2 rounded-xl border border-slate-900/10 bg-white/90 px-2.5 py-1.5 text-xs font-semibold md:hidden dark:border-white/10 dark:bg-slate-900"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-[11px] font-bold text-gold-deep dark:text-gold-bright">
                    {user.name[0]}
                  </div>
                  {!owner && <LogOut size={13} />}
                </button>
              </div>
            </div>

            {/* Mobile search bar */}
            <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-slate-900/10 bg-white/90 px-3 py-2 sm:hidden dark:border-white/10 dark:bg-slate-900/80">
              <Search size={14} className="text-ink-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search orders, items, purity..."
                className="w-full bg-transparent text-xs outline-none"
              />
              {search && (
                <button type="button" onClick={() => setSearch('')}>
                  <X size={13} />
                </button>
              )}
            </div>
          </header>

          {/* Main Workspace Container */}
          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-5 pb-28 sm:px-6 md:pb-10 lg:px-8">
            {error && (
              <div className="mb-4 flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300">
                <AlertTriangle size={16} />
                <span className="flex-1">{error}</span>
                <button type="button" onClick={() => setError('')} className="font-bold">
                  Dismiss
                </button>
              </div>
            )}

            <AnimatePresence mode="wait">
              <PageTransition3D pageKey={page}>
                {/* Welcome Header */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <div className="text-[10px] font-bold tracking-[0.16em] text-gold-deep uppercase dark:text-gold-bright">
                      {formattedDate} · {formattedTime} · Surat
                    </div>
                    <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                      {page === 'dashboard'
                        ? `${greeting}, ${user.name.split(' ')[0]}`
                        : activeNav.label}
                    </h1>
                    <p className="mt-1 text-xs text-ink-muted sm:text-sm dark:text-slate-400">
                      {page === 'dashboard'
                        ? 'Live snapshot across your jewellery stock, karigar stages, and balances.'
                        : 'Manage your jewellery ERP workflow across mobile and desktop.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                      Demo Environment
                    </span>
                    <button
                      type="button"
                      onClick={() => setAiOpen(true)}
                      className="gold-cta inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition active:scale-95"
                    >
                      <img src="/ai-bot.svg" alt="" className="h-5 w-5 rounded-full" />
                      Ask AI Assistant
                    </button>
                  </div>
                </div>

                {/* OWNER OVERVIEW */}
                {page === 'dashboard' && owner && (
                  <>
                    {/* 3D Interactive Hero Vault Card */}
                    <div className="relative overflow-hidden rounded-3xl border border-gold/25 bg-gradient-to-br from-[#0f172a] via-[#16213e] to-[#0b101d] p-5 text-white shadow-2xl sm:p-7">
                      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-400/20 blur-3xl" />
                      <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
                        <div className="space-y-3 md:col-span-7">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-gold/15 px-3 py-1 text-[11px] font-semibold text-gold-bright">
                            <Gem size={13} /> 3D Atelier Vault Overview
                          </span>
                          <h2 className="font-display text-xl font-extrabold leading-snug sm:text-2xl">
                            Real-time stock purity, karigar progress & AI insights in one 3D cockpit.
                          </h2>
                          <p className="max-w-xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                            Tap any KPI card below to drill down, or open the multilingual AI assistant to query 22K gold stock, pending orders, and customer balances.
                          </p>
                          <div className="flex flex-wrap gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => setPage('inventory')}
                              className="gold-cta rounded-xl px-4 py-2 text-xs font-bold transition active:scale-95"
                            >
                              Explore 22K Vault
                            </button>
                            <button
                              type="button"
                              onClick={() => setPage('orders')}
                              className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/15"
                            >
                              Track Orders
                            </button>
                          </div>
                        </div>

                        <div className="h-44 sm:h-52 md:col-span-5">
                          <Jewel3DScene variant="hero" className="h-full w-full cursor-grab" />
                        </div>
                      </div>
                    </div>

                    {/* 4 Interactive 3D KPI Bento Cards */}
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                      <TiltCard3D
                        onClick={() => setPage('inventory')}
                        className="glass-card group rounded-2xl p-4 sm:p-5"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-gold-deep dark:text-gold-bright">
                          <Boxes size={19} />
                        </div>
                        <div className="mt-3 text-xs font-medium text-ink-muted dark:text-slate-400">
                          Inventory Items
                        </div>
                        <div className="mt-1 font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
                          {stats.inventory_items ?? '—'}
                        </div>
                        <div className="mt-1 text-[11px] text-ink-muted dark:text-slate-400">
                          Across demo catalogue
                        </div>
                      </TiltCard3D>

                      <TiltCard3D
                        delay={0.05}
                        onClick={() => setPage('orders')}
                        className="glass-card group rounded-2xl p-4 sm:p-5"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-700 dark:text-sky-300">
                          <ClipboardList size={19} />
                        </div>
                        <div className="mt-3 text-xs font-medium text-ink-muted dark:text-slate-400">
                          Active Orders
                        </div>
                        <div className="mt-1 font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
                          {stats.active_orders ?? '—'}
                        </div>
                        <div className="mt-1 text-[11px] text-ink-muted dark:text-slate-400">
                          In progress & ready
                        </div>
                      </TiltCard3D>

                      <TiltCard3D
                        delay={0.1}
                        onClick={() => setPage('payments')}
                        className="glass-card group rounded-2xl p-4 sm:p-5"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                          <Wallet size={19} />
                        </div>
                        <div className="mt-3 text-xs font-medium text-ink-muted dark:text-slate-400">
                          Outstanding
                        </div>
                        <div className="mt-1 font-display text-xl font-extrabold tabular-nums sm:text-3xl">
                          {money(stats.outstanding)}
                        </div>
                        <div className="mt-1 text-[11px] text-ink-muted dark:text-slate-400">
                          Demo order balances
                        </div>
                      </TiltCard3D>

                      <TiltCard3D
                        delay={0.15}
                        onClick={() => setPage('orders')}
                        className="glass-card group rounded-2xl p-4 sm:p-5"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-700 dark:text-rose-300">
                          <AlertTriangle size={19} />
                        </div>
                        <div className="mt-3 text-xs font-medium text-ink-muted dark:text-slate-400">
                          Overdue Orders
                        </div>
                        <div className="mt-1 font-display text-2xl font-extrabold tabular-nums sm:text-3xl">
                          {stats.overdue_orders ?? '—'}
                        </div>
                        <div className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">
                          Needs attention
                        </div>
                      </TiltCard3D>
                    </div>

                    {/* Split Inventory + Attention Grid */}
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                      <div className="glass-card rounded-2xl p-5 lg:col-span-7">
                        <PanelHead
                          title="Inventory Snapshot"
                          sub="Available net weight · demo records"
                          action="View inventory"
                          onAction={() => setPage('inventory')}
                        />
                        <div className="space-y-2.5">
                          {(dashboard?.inventory || []).slice(0, 4).map((i) => (
                            <div
                              key={i.id}
                              className="flex items-center justify-between gap-3 rounded-xl border border-slate-900/6 bg-white/75 p-3 dark:border-white/10 dark:bg-slate-900/60"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-gold-deep dark:text-gold-bright">
                                  <Gem size={16} />
                                </div>
                                <div className="min-w-0">
                                  <div className="truncate text-xs font-bold sm:text-sm">
                                    {i.item_name}
                                  </div>
                                  <div className="text-[11px] text-ink-muted dark:text-slate-400">
                                    Gross {i.gross_weight.toFixed(2)} g · {i.metal}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2.5 shrink-0">
                                <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-gold-deep dark:text-gold-bright">
                                  {i.purity}
                                </span>
                                <span className="font-display text-sm font-extrabold tabular-nums">
                                  {i.available_net_weight.toFixed(2)} g
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="glass-card rounded-2xl p-5 lg:col-span-5">
                        <PanelHead
                          title="Needs Your Attention"
                          sub="Prioritized follow-ups"
                        />
                        <div className="space-y-3">
                          {(dashboard?.alerts || []).length ? (
                            dashboard.alerts.map((o) => (
                              <div
                                key={o.id}
                                className="flex items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/8 p-3"
                              >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-700 dark:text-rose-300">
                                  <Clock3 size={17} />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="truncate text-xs font-bold">
                                    {o.order_code} · {o.customer_name}
                                  </div>
                                  <div className="truncate text-[11px] text-ink-muted dark:text-slate-400">
                                    {o.item_name} · Due {formatDate(o.due_date)}
                                  </div>
                                </div>
                                <StatusBadge value="Delayed" />
                              </div>
                            ))
                          ) : (
                            <div className="rounded-xl bg-slate-900/4 p-4 text-center text-xs text-ink-muted dark:bg-white/5">
                              No overdue orders in demo data.
                            </div>
                          )}

                          <div className="flex items-center gap-3 rounded-xl border border-gold/25 bg-amber-500/10 p-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-gold-deep dark:text-gold-bright">
                              <Wallet size={17} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold">Payment Follow-up</div>
                              <div className="text-[11px] text-ink-muted dark:text-slate-400">
                                Review pending customer balances
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setPage('payments')}
                              className="rounded-lg bg-obsidian px-3 py-1.5 text-[11px] font-bold text-gold-bright"
                            >
                              Review
                            </button>
                          </div>

                          <div className="pt-1">
                            <CashflowChart orders={dashboard?.orders || []} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Recent Orders */}
                    <OrdersSection
                      orders={(dashboard?.orders || []).slice(0, 5)}
                      owner={owner}
                      search={search}
                    />
                  </>
                )}

                {page === 'inventory' && owner && (
                  <InventorySection
                    inventory={dashboard?.inventory || []}
                    search={search}
                  />
                )}

                {page === 'orders' && (
                  <OrdersSection orders={orders} owner={owner} search={search} />
                )}

                {page === 'payments' && owner && (
                  <PaymentsSection orders={orders} search={search} />
                )}

                {page === 'new-request' && !owner && (
                  <NewRequestSection
                    orders={orders}
                    requests={requests}
                    selectedOrder={selectedOrder}
                    setSelectedOrder={setSelectedOrder}
                    oldRequirement={oldRequirement}
                    setOldRequirement={setOldRequirement}
                    requestText={requestText}
                    setRequestText={setRequestText}
                    onSubmit={submitRequest}
                  />
                )}

                {page === 'requests' && (
                  <div className="glass-card rounded-2xl p-5">
                    <PanelHead
                      title={owner ? 'Customer Change Requests' : 'Your Change Requests'}
                      sub={
                        owner
                          ? 'Review requests before any order modification.'
                          : 'Track whether your request is pending, approved or rejected.'
                      }
                    />
                    <RequestList rows={requests} owner={owner} onDecide={decide} />
                  </div>
                )}

                <footer className="pt-4 text-center text-[11px] text-ink-muted dark:text-slate-500">
                  Independent proof-of-concept · Sample data only · Not affiliated with SocioLedger production systems
                </footer>
              </PageTransition3D>
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Mobile Floating Glass Bottom Navigation Bar (Stitch Mobile Design) */}
      <nav
        aria-label="Mobile Navigation"
        className="glass-nav safe-bottom fixed right-3 bottom-3 left-3 z-40 flex items-center justify-around rounded-2xl px-2 py-2 md:hidden"
      >
        {mobilePrimaryTabs.map((tab) => {
          const Icon = tab.icon;
          const active = page === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setPage(tab.id);
                setMobileMoreOpen(false);
              }}
              className={`relative flex flex-1 flex-col items-center justify-center rounded-xl py-1.5 text-[10px] font-semibold transition active:scale-95 ${
                active
                  ? 'text-obsidian'
                  : 'text-ink-muted dark:text-slate-300'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobileNavActive"
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  className="gold-cta absolute inset-0 rounded-xl"
                />
              )}
              <div className="relative z-10 flex items-center">
                <Icon size={18} />
                {tab.badge > 0 && (
                  <span className="ml-0.5 rounded-full bg-obsidian px-1.5 text-[9px] font-bold text-gold-bright">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="relative z-10 mt-0.5">{tab.label}</span>
            </button>
          );
        })}

        {owner && (
          <button
            type="button"
            onClick={() => setMobileMoreOpen(true)}
            className={`relative flex flex-1 flex-col items-center justify-center rounded-xl py-1.5 text-[10px] font-semibold transition active:scale-95 ${
              page === 'inventory' || page === 'payments'
                ? 'text-gold-deep dark:text-gold-bright'
                : 'text-ink-muted dark:text-slate-300'
            }`}
          >
            <Menu size={18} />
            <span className="mt-0.5">More</span>
          </button>
        )}
      </nav>

      {/* Mobile "More" Bottom Sheet for Owner */}
      <AnimatePresence>
        {mobileMoreOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileMoreOpen(false)}
            className="fixed inset-0 z-50 flex items-end bg-slate-950/50 backdrop-blur-xs md:hidden"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-nav safe-bottom w-full rounded-t-3xl p-5"
            >
              <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-slate-400/40" />
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="font-display text-base font-extrabold">{user.name}</div>
                  <div className="text-xs text-ink-muted dark:text-slate-400">
                    Shree Jewels · Surat Main Branch
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMoreOpen(false)}
                  className="rounded-xl p-2 text-ink-muted"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPage('inventory');
                    setMobileMoreOpen(false);
                  }}
                  className="glass-card flex items-center gap-3 rounded-2xl p-4 text-left"
                >
                  <Boxes size={20} className="text-gold-deep dark:text-gold-bright" />
                  <div>
                    <div className="text-xs font-bold">Inventory</div>
                    <div className="text-[10px] text-ink-muted dark:text-slate-400">
                      Gold & Silver
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPage('payments');
                    setMobileMoreOpen(false);
                  }}
                  className="glass-card flex items-center gap-3 rounded-2xl p-4 text-left"
                >
                  <Wallet size={20} className="text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <div className="text-xs font-bold">Payments</div>
                    <div className="text-[10px] text-ink-muted dark:text-slate-400">
                      Balances
                    </div>
                  </div>
                </button>
              </div>

              <button
                type="button"
                onClick={logout}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 py-3 text-xs font-bold text-rose-700 dark:text-rose-300"
              >
                <LogOut size={16} /> Sign out of Demo Account
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persistent Bottom-Right Floating AI Assistant (Owner + Customer, Mobile + Desktop) */}
      <FloatingAIChat
        open={aiOpen}
        setOpen={setAiOpen}
        user={user}
        orders={orders}
        chat={chat}
        onClearChat={() => user?.email && setChatForUser(user.email, () => [welcomeForUser(user)])}
        query={query}
        setQuery={setQuery}
        onAsk={ask}
        asking={asking}
      />

      {/* Toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            className="fixed right-4 bottom-24 z-50 flex items-center gap-2 rounded-2xl bg-obsidian px-4 py-3 text-xs font-semibold text-white shadow-2xl md:bottom-6 dark:bg-gold dark:text-obsidian"
          >
            <CheckCircle2 size={16} className="text-emerald-400 dark:text-obsidian" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
