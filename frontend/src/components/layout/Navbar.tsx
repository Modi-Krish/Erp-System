import React from 'react';
import { Menu, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

interface NavbarProps {
  onMenuClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const { user, logout } = useAuth();

  const roleVariantMap: Record<string, 'primary' | 'secondary' | 'tertiary' | 'emerald'> = {
    ADMIN: 'primary',
    SALES: 'emerald',
    WAREHOUSE: 'tertiary',
    ACCOUNTS: 'secondary',
  };

  return (
    <header className="h-16 bg-[#F3EDF7]/90 backdrop-blur-md border-b border-[#79747E]/20 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 shadow-xs">
      <div className="flex items-center space-x-4">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-full text-[#49454F] hover:text-[#1C1B1F] hover:bg-[#6750A4]/10 md:hidden transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:flex items-center space-x-2">
          <span className="text-xs font-semibold text-[#49454F]">Role Access:</span>
          {user && (
            <Badge variant={roleVariantMap[user.role] || 'secondary'}>
              {user.role}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {user && (
          <div className="flex items-center space-x-3">
            <div className="hidden md:block text-right">
              <p className="text-xs font-bold text-[#1C1B1F]">{user.name}</p>
              <p className="text-[10px] text-[#49454F] font-medium">{user.role}</p>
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
