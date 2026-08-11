import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  Boxes,
  FileText,
  ShieldCheck,
  Settings,
  Activity,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { title: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
    { title: 'Activity', path: '/activity', icon: Activity, roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
    { title: 'Customers', path: '/customers', icon: Users, roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
    { title: 'Products', path: '/products', icon: Package, roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
    { title: 'Inventory', path: '/inventory', icon: Boxes, roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
    { title: 'Challans', path: '/challans', icon: FileText, roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
    { title: 'Settings', path: '/settings', icon: Settings, roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
  ];

  const userRole = user?.role || 'SALES';

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:static top-0 left-0 z-40 h-full w-[260px] bg-[var(--ln-sidebar)] text-[var(--ln-on-sidebar)] transform transition-transform duration-300 ease-[var(--ln-easing)] md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col border-r border-[#2C2C40] shadow-xl md:shadow-none shrink-0`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 shrink-0 mt-2 mb-4">
          <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center mr-3">
            <ShieldCheck className="w-5 h-5 text-[var(--ln-sidebar)]" />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-white">
            Mini-Erp-Crm
          </h1>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            if (!item.roles.includes(userRole)) return null;
            const Icon = item.icon;
            
            return (
              <NavLink
                key={item.title}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive && !item.path.startsWith('#')
                      ? 'bg-white/10 text-white shadow-sm'
                      : 'text-[#A0A0B0] hover:bg-white/5 hover:text-[#E8E8E8]'
                  }`
                }
              >
                <Icon className={`w-4.5 h-4.5 ${!item.path.startsWith('#') ? '' : 'opacity-50'}`} />
                <span className={item.path.startsWith('#') ? 'opacity-50' : ''}>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Priority Deal Widget (Mock matching design) */}
        <div className="px-4 py-4 shrink-0">
          <div className="bg-[#24243A] rounded-xl p-4 border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-[var(--ln-warning)]" />
            <h4 className="text-sm font-semibold text-white mb-1.5">Priority deal</h4>
            <p className="text-[11px] text-[#A0A0B0] leading-relaxed mb-3">
              The lead is already in the pipeline. Assign a manager and continue.
            </p>
            <button className="w-full py-1.5 bg-white text-[var(--ln-sidebar)] text-xs font-bold rounded-md hover:bg-gray-100 transition-colors">
              Assign
            </button>
          </div>
        </div>

        {/* User Info Footer */}
        <div className="p-4 shrink-0 border-t border-white/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-sm border border-white/10">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate max-w-[120px]">
                  {user?.name}
                </p>
                <p className="text-[10px] text-[#A0A0B0] uppercase tracking-wider">{user?.role}</p>
              </div>
            </div>
            <button 
              onClick={logout}
              className="p-2 text-[#A0A0B0] hover:text-white hover:bg-white/5 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
