import React from 'react';
import { LogOut, User as UserIcon, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  const roleVariantMap: Record<string, 'primary' | 'secondary' | 'tertiary' | 'emerald'> = {
    ADMIN: 'primary',
    SALES: 'emerald',
    WAREHOUSE: 'tertiary',
    ACCOUNTS: 'secondary',
  };

  return (
    <header className="h-16 bg-[#F3EDF7]/90 backdrop-blur-md border-b border-[#79747E]/20 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-8 shadow-xs">
      {/* Brand Header */}
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-2xl bg-[#6750A4] flex items-center justify-center shadow-md shadow-[#6750A4]/20">
          <ShieldCheck className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-extrabold text-[#1C1B1F] tracking-tight leading-none">
            Mini ERP <span className="text-[#6750A4]">+ CRM</span>
          </h1>
          <p className="text-[10px] text-[#49454F] font-semibold tracking-wider uppercase mt-1">
            Material You Portal
          </p>
        </div>
      </div>

      {/* User Info & Role Badge */}
      <div className="flex items-center space-x-4">
        {user && (
          <div className="flex items-center space-x-3">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-[#1C1B1F]">{user.name}</p>
              <div className="mt-0.5">
                <Badge variant={roleVariantMap[user.role] || 'secondary'}>
                  {user.role}
                </Badge>
              </div>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#EADDFF] border border-[#6750A4]/30 flex items-center justify-center text-[#21005D]">
              <UserIcon className="w-4.5 h-4.5" />
            </div>
          </div>
        )}

        <Button
          variant="outlined"
          size="sm"
          onClick={logout}
          icon={LogOut}
        >
          Logout
        </Button>
      </div>
    </header>
  );
};
