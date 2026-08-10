import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  Boxes,
  FileText,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const BottomNav: React.FC = () => {
  const { user } = useAuth();
  const userRole = user?.role || 'SALES';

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
      title: 'Inventory',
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

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-full px-4">
      {/* Floating Material You Pill Navigation Dock */}
      <nav className="bg-[#F3EDF7]/95 backdrop-blur-xl border border-[#79747E]/30 rounded-full shadow-2xl px-3 py-2 flex items-center space-x-1 sm:space-x-2 animate-slideUp">
        {navItems.map((item) => {
          if (!item.roles.includes(userRole)) return null;

          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `relative group flex flex-col items-center justify-center p-2.5 rounded-full transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-95 ${
                  isActive
                    ? 'bg-[#EADDFF] text-[#21005D] shadow-sm'
                    : 'text-[#49454F] hover:bg-[#6750A4]/15 hover:text-[#1C1B1F]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {/* Floating Pop-Up Tooltip Label */}
                  <span className="absolute -top-10 scale-95 opacity-0 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] pointer-events-none text-[11px] font-extrabold bg-[#1C1B1F] text-white px-3 py-1 rounded-full shadow-xl whitespace-nowrap z-50">
                    {item.title}
                  </span>

                  {/* Icon with Pop-Up Scale & Lift Animation on Hover */}
                  <div className="transform transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-125 group-hover:-translate-y-2">
                    <Icon className="w-5 h-5 flex-shrink-0" />
                  </div>

                  {/* Active Indicator Dot */}
                  {isActive && (
                    <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-[#6750A4] animate-pulse" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};
