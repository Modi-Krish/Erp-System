import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { User, Bell, Building, Shield, LogOut } from 'lucide-react';

export const Settings: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'company', label: 'Company Info', icon: Building },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--ln-text-primary)] tracking-tight">
          Settings
        </h1>
        <p className="text-sm text-[var(--ln-text-secondary)] mt-1">
          Manage your personal account and workspace preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Settings Navigation */}
        <div className="md:col-span-3 space-y-1">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--ln-accent-light)] text-[var(--ln-accent)]'
                    : 'text-[var(--ln-text-secondary)] hover:bg-gray-100 hover:text-[var(--ln-text-primary)]'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
          
          <div className="pt-4 mt-4 border-t border-[var(--ln-border)]">
            <button
              onClick={logout}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium text-[var(--ln-danger)] hover:bg-[var(--ln-danger-bg)] transition-colors"
            >
              <LogOut className="w-4.5 h-4.5" />
              <span>Log out</span>
            </button>
          </div>
        </div>

        {/* Settings Content Area */}
        <div className="md:col-span-9">
          <div className="ln-card p-6 min-h-[400px]">
            
            {activeTab === 'profile' && (
              <div className="space-y-6 animate-fadeIn">
                <h3 className="text-lg font-semibold text-[var(--ln-text-primary)] mb-4 border-b border-[var(--ln-border)] pb-2">Profile Details</h3>
                
                <div className="flex items-center space-x-6 mb-6">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-2xl shadow-sm">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <Button variant="outlined">Change Avatar</Button>
                    <p className="text-xs text-[var(--ln-text-secondary)] mt-2">JPG, GIF or PNG. Max size of 800K</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Full Name</label>
                    <input type="text" defaultValue={user?.name} className="w-full px-3 py-2 ln-input text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Email Address</label>
                    <input type="email" defaultValue={user?.email} className="w-full px-3 py-2 ln-input text-sm" disabled />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Role</label>
                    <input type="text" defaultValue={user?.role} className="w-full px-3 py-2 ln-input text-sm bg-gray-50 text-[var(--ln-text-secondary)]" disabled />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button variant="filled">Save Changes</Button>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-6 animate-fadeIn text-center py-12">
                <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-[var(--ln-text-primary)]">Notification Preferences</h3>
                <p className="text-sm text-[var(--ln-text-secondary)] max-w-md mx-auto">
                  Notification settings module is currently under development. You'll be able to configure email and push alerts here soon.
                </p>
              </div>
            )}

            {activeTab === 'company' && (
              <div className="space-y-6 animate-fadeIn text-center py-12">
                <Building className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-[var(--ln-text-primary)]">Company Information</h3>
                <p className="text-sm text-[var(--ln-text-secondary)] max-w-md mx-auto">
                  Company details and workspace branding can only be managed by administrators.
                </p>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6 animate-fadeIn">
                <h3 className="text-lg font-semibold text-[var(--ln-text-primary)] mb-4 border-b border-[var(--ln-border)] pb-2">Change Password</h3>
                
                <div className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Current Password</label>
                    <input type="password" placeholder="••••••••" className="w-full px-3 py-2 ln-input text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">New Password</label>
                    <input type="password" placeholder="••••••••" className="w-full px-3 py-2 ln-input text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Confirm New Password</label>
                    <input type="password" placeholder="••••••••" className="w-full px-3 py-2 ln-input text-sm" />
                  </div>
                </div>

                <div className="pt-4">
                  <Button variant="filled">Update Password</Button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};
