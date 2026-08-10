import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  Boxes,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  const navItems = [
    {
      title: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
      roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'],
    },
    {
      title: 'Customers CRM',
      path: '/customers',
      icon: Users,
      roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'],
    },
    {
      title: 'Products',
      path: '/products',
      icon: Package,
      roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'],
    },
    {
      title: 'Inventory & Movements',
      path: '/inventory',
      icon: Boxes,
      roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'],
    },
    {
      title: 'Sales Challans',
      path: '/challans',
      icon: FileText,
      roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'],
    },
  ];

  const userRole = user?.role || 'SALES';

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#1C1B1F]/50 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      {/* Navigation Drawer Container */}
      <aside
        className={`fixed top-0 left-0 z-40 h-full w-64 bg-[#F3EDF7] border-r border-[#79747E]/20 transform transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col shadow-lg`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-[#79747E]/20 bg-[#F3EDF7]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#6750A4] flex items-center justify-center shadow-md shadow-[#6750A4]/20">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[#1C1B1F] tracking-tight leading-none">
                Mini ERP <span className="text-[#6750A4]">+ CRM</span>
              </h1>
              <p className="text-[10px] text-[#49454F] font-medium tracking-wider uppercase mt-1">
                Material You Ops
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Items (M3 Active Pills) */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            if (!item.roles.includes(userRole)) return null;

            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center space-x-3.5 px-4 py-3 rounded-full font-medium text-xs tracking-wide transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${
                    isActive
                      ? 'bg-[#EADDFF] text-[#21005D] font-bold shadow-sm'
                      : 'text-[#49454F] hover:bg-[#6750A4]/10 hover:text-[#1C1B1F]'
                  }`
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User Info Footer */}
        <div className="p-4 border-t border-[#79747E]/20 bg-[#F3EDF7]">
          <div className="flex items-center space-x-3 p-3 rounded-2xl bg-[#E8DEF8]/60 border border-[#79747E]/10">
            <div className="w-9 h-9 rounded-full bg-[#6750A4] flex items-center justify-center text-white font-bold text-xs shadow-sm">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-[#1C1B1F] truncate">
                {user?.name}
              </p>
              <p className="text-[10px] text-[#49454F] truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
