import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard, Radio, ShieldAlert, Upload, Bell,
  BrainCircuit, MonitorCog, Settings, LogOut, ChevronLeft,
  ChevronRight, Search, User as UserIcon, Activity, Shield, Menu
} from 'lucide-react';
import { wsService } from '../services/websocket';
import type { User } from '../types';

interface AppLayoutProps {
  children: React.ReactNode;
  user: User;
  onLogout: () => void;
}

interface NavSection {
  title: string;
  items: Array<{
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    path: string;
    badge?: number;
  }>;
}

const navSections: NavSection[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
      { label: 'Live Monitor', icon: Radio, path: '/monitor' },
      { label: 'Alerts', icon: Bell, path: '/alerts' },
    ],
  },
  {
    title: 'Analysis',
    items: [
      { label: 'Threat Analytics', icon: ShieldAlert, path: '/threats' },
      { label: 'Windows Security', icon: MonitorCog, path: '/windows' },
      { label: 'ML Insights', icon: BrainCircuit, path: '/ml' },
    ],
  },
  {
    title: 'Data',
    items: [
      { label: 'Log Upload', icon: Upload, path: '/upload' },
    ],
  },
  {
    title: 'System',
    items: [
      { label: 'Settings', icon: Settings, path: '/settings' },
    ],
  },
];

export function AppLayout({ children, user, onLogout }: AppLayoutProps) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [alertCount, setAlertCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    wsService.on('connected', () => setWsConnected(true));
    wsService.on('disconnected', () => setWsConnected(false));
    wsService.on('alert', () => {
      setAlertCount(prev => prev + 1);
    });

    return () => {
      wsService.off('connected', () => {});
      wsService.off('disconnected', () => {});
    };
  }, []);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-[#050a14] text-foreground grid-bg">
      {/* Scan line effect */}
      <div className="scan-line" />

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-[#0a1428]/95 backdrop-blur-xl border-r border-cyan-500/10 z-50 transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-60'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-cyan-500/10">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <span className="font-bold text-sm tracking-wide cyber-glow block">
                  CyberAI
                </span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  SOC Platform
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-6 overflow-y-auto scrollbar-thin" style={{ height: 'calc(100% - 140px)' }}>
          {navSections.map((section) => (
            <div key={section.title}>
              {!collapsed && (
                <h3 className="text-[10px] uppercase tracking-wider text-muted-foreground/60 px-3 mb-2">
                  {section.title}
                </h3>
              )}
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const active = isActive(item.path);
                  const Icon = item.icon;
                  return (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        onClick={() => setMobileOpen(false)}
                        className={`nav-item ${active ? 'active' : ''} ${collapsed ? 'justify-center' : ''}`}
                      >
                        <Icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-cyan-400' : ''}`} />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                        {!collapsed && item.label === 'Alerts' && alertCount > 0 && (
                          <span className="ml-auto bg-red-500/20 text-red-400 text-xs px-1.5 py-0.5 rounded-full">
                            {alertCount}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Collapse button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute bottom-4 right-4 p-1.5 rounded-md bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 hidden lg:block"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </aside>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${collapsed ? 'lg:ml-16' : 'lg:ml-60'}`}>
        {/* Top Header */}
        <header className="h-16 bg-[#0a1428]/80 backdrop-blur-xl border-b border-cyan-500/10 flex items-center px-4 lg:px-6 sticky top-0 z-30">
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 rounded-md hover:bg-cyan-500/10 text-muted-foreground mr-2"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Search */}
          <div className="flex-1 max-w-md relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search logs, alerts, IPs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-10 pr-4 rounded-md bg-muted/50 border border-border/50 text-sm focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 placeholder:text-muted-foreground/50"
            />
          </div>

          {/* Right section */}
          <div className="ml-auto flex items-center gap-3">
            {/* WebSocket Status */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted/30">
              <Activity className={`w-3.5 h-3.5 ${wsConnected ? 'text-green-400' : 'text-red-400'}`} />
              <span className={`text-xs ${wsConnected ? 'text-green-400' : 'text-red-400'}`}>
                {wsConnected ? 'LIVE' : 'OFFLINE'}
              </span>
            </div>

            {/* Alert badge */}
            <Link
              to="/alerts"
              className="relative p-2 rounded-md hover:bg-cyan-500/10 text-muted-foreground hover:text-foreground transition-colors"
            >
              <Bell className="w-5 h-5" />
              {alertCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[10px] text-white font-medium">
                  {alertCount > 9 ? '9+' : alertCount}
                </span>
              )}
            </Link>

            {/* User */}
            <div className="flex items-center gap-2 pl-3 border-l border-border/50">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20 flex items-center justify-center">
                <UserIcon className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium">{user.username}</p>
                <p className="text-[10px] text-muted-foreground uppercase">{user.role}</p>
              </div>
              <button
                onClick={onLogout}
                className="p-1.5 rounded-md hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-colors ml-2"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
