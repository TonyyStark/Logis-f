import { useState } from 'react';
import { Settings as SettingsIcon, User as UserIcon, Shield, Bell, Monitor, Save } from 'lucide-react';
import type { User } from '../types';

interface SettingsProps {
  user: User;
}

export function Settings({ user }: SettingsProps) {
  const [activeTab, setActiveTab] = useState('profile');
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    criticalOnly: false,
  });
  const [display, setDisplay] = useState({
    theme: 'dark',
    density: 'comfortable',
    autoRefresh: 30,
  });

  const tabs = [
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'display', label: 'Display', icon: Monitor },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-cyan-400" />
          Settings
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your account and platform preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="soc-card p-2 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'bg-cyan-500/10 text-cyan-400'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {/* Profile */}
          {activeTab === 'profile' && (
            <div className="soc-card p-6 space-y-6">
              <h2 className="text-lg font-semibold">Profile Information</h2>
              
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-2 border-cyan-500/20 flex items-center justify-center">
                  <UserIcon className="w-8 h-8 text-cyan-400" />
                </div>
                <div>
                  <p className="font-semibold">{user.username}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  <span className="text-xs px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 uppercase">
                    {user.role}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Username</label>
                  <input
                    type="text"
                    value={user.username}
                    readOnly
                    className="w-full h-10 px-3 rounded-md bg-muted/30 border border-border/50 text-muted-foreground"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Email</label>
                  <input
                    type="email"
                    value={user.email}
                    readOnly
                    className="w-full h-10 px-3 rounded-md bg-muted/30 border border-border/50 text-muted-foreground"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Full Name</label>
                  <input
                    type="text"
                    value={user.full_name || ''}
                    readOnly
                    className="w-full h-10 px-3 rounded-md bg-muted/30 border border-border/50 text-muted-foreground"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Role</label>
                  <input
                    type="text"
                    value={user.role}
                    readOnly
                    className="w-full h-10 px-3 rounded-md bg-muted/30 border border-border/50 text-muted-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Member Since</label>
                <p className="text-sm">{new Date(user.created_at).toLocaleDateString()}</p>
              </div>
            </div>
          )}

          {/* Security */}
          {activeTab === 'security' && (
            <div className="soc-card p-6 space-y-6">
              <h2 className="text-lg font-semibold">Security Settings</h2>
              
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-green-500/5 border border-green-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-5 h-5 text-green-400" />
                    <span className="font-medium">Account Status</span>
                  </div>
                  <p className="text-sm text-green-400">Active and secure</p>
                </div>

                <div>
                  <label className="text-sm font-medium mb-1 block">Current Password</label>
                  <input
                    type="password"
                    placeholder="Enter current password"
                    className="w-full max-w-md h-10 px-3 rounded-md bg-muted/50 border border-border/50 focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">New Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    className="w-full max-w-md h-10 px-3 rounded-md bg-muted/50 border border-border/50 focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    className="w-full max-w-md h-10 px-3 rounded-md bg-muted/50 border border-border/50 focus:outline-none focus:border-cyan-500/50"
                  />
                </div>

                <button className="flex items-center gap-2 px-4 py-2 bg-cyan-500/10 text-cyan-400 rounded-md hover:bg-cyan-500/20 transition-colors">
                  <Save className="w-4 h-4" />
                  Update Password
                </button>
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <div className="soc-card p-6 space-y-6">
              <h2 className="text-lg font-semibold">Notification Preferences</h2>
              
              <div className="space-y-4">
                {[
                  { key: 'email', label: 'Email Notifications', desc: 'Receive alert summaries via email' },
                  { key: 'push', label: 'Push Notifications', desc: 'Real-time browser notifications for critical alerts' },
                  { key: 'criticalOnly', label: 'Critical Alerts Only', desc: 'Only notify for critical severity alerts' },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                    <div>
                      <p className="font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <button
                      onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof notifications] }))}
                      className={`w-11 h-6 rounded-full transition-colors relative ${
                        notifications[item.key as keyof typeof notifications] ? 'bg-cyan-500' : 'bg-muted'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                        notifications[item.key as keyof typeof notifications] ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Display */}
          {activeTab === 'display' && (
            <div className="soc-card p-6 space-y-6">
              <h2 className="text-lg font-semibold">Display Settings</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Theme</label>
                  <div className="flex gap-3">
                    {['dark', 'light', 'system'].map((theme) => (
                      <button
                        key={theme}
                        onClick={() => setDisplay(prev => ({ ...prev, theme }))}
                        className={`px-4 py-2 rounded-md text-sm capitalize transition-colors ${
                          display.theme === theme
                            ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                            : 'bg-muted/50 text-muted-foreground border border-border/30'
                        }`}
                      >
                        {theme}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Data Density</label>
                  <div className="flex gap-3">
                    {['compact', 'comfortable', 'spacious'].map((density) => (
                      <button
                        key={density}
                        onClick={() => setDisplay(prev => ({ ...prev, density }))}
                        className={`px-4 py-2 rounded-md text-sm capitalize transition-colors ${
                          display.density === density
                            ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                            : 'bg-muted/50 text-muted-foreground border border-border/30'
                        }`}
                      >
                        {density}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Auto-refresh Interval: {display.autoRefresh}s
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="300"
                    step="10"
                    value={display.autoRefresh}
                    onChange={(e) => setDisplay(prev => ({ ...prev, autoRefresh: Number(e.target.value) }))}
                    className="w-full max-w-md accent-cyan-400"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
