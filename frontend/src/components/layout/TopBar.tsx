import React, { useState } from 'react';
import { Search, Filter, Plus, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../common/Button';

interface TopBarProps {
  onMenuClick?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchTerm.trim()) {
      navigate(`/customers?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <div className="h-16 px-4 sm:px-8 border-b border-[var(--ln-border)] bg-[var(--ln-background)] flex items-center justify-between sticky top-0 z-30">
      
      {/* Left side: Mobile menu toggle + Global Search */}
      <div className="flex items-center flex-1 max-w-xl">
        <button 
          className="mr-3 p-2 rounded-lg text-[var(--ln-text-secondary)] hover:bg-black/5 md:hidden"
          onClick={onMenuClick}
        >
          <Menu className="w-5 h-5" />
        </button>
        
        <div className="relative w-full max-w-md hidden sm:block">
          <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--ln-text-secondary)]" />
          <input 
            type="text" 
            placeholder="Search customers..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleSearch}
            className="w-full pl-9 pr-4 py-2 bg-white border border-[var(--ln-border)] rounded-full text-sm text-[var(--ln-text-primary)] focus:outline-none focus:border-[var(--ln-accent)] focus:ring-2 focus:ring-[var(--ln-accent)]/10 transition-all"
          />
        </div>
      </div>

      {/* Right side: Actions */}
      <div className="flex items-center space-x-3">
        <Button variant="outlined" className="hidden md:flex bg-white rounded-full text-xs py-1.5 px-3 h-9 border-[var(--ln-border)]" icon={Filter}>
          Filters
        </Button>
        <Button 
          variant="filled" 
          onClick={() => navigate('/customers', { state: { openAddModal: true } })}
          className="bg-[var(--ln-accent)] hover:bg-[var(--ln-accent-hover)] text-white rounded-md text-sm px-4 h-9 shadow-sm" 
          icon={Plus}
        >
          Add customer
        </Button>
      </div>

    </div>
  );
};
