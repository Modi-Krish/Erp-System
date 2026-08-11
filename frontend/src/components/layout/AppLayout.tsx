import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { Toast } from '../common/Toast';

export const AppLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showMockNotice, setShowMockNotice] = useState(false);

  useEffect(() => {
    const hasShown = sessionStorage.getItem('mockDataNoticeShownV2');
    if (!hasShown) {
      setShowMockNotice(true);
      sessionStorage.setItem('mockDataNoticeShownV2', 'true');
      const timer = setTimeout(() => {
        setShowMockNotice(false);
      }, 10000); // 10 seconds
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <div className="flex h-screen bg-[var(--ln-background)] text-[var(--ln-text-primary)] overflow-hidden font-sans">
      
      {/* Sidebar for navigation */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar onMenuClick={() => setIsSidebarOpen(true)} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 animate-fadeIn">
          <div className="max-w-[1400px] mx-auto w-full pb-20">
            <Outlet />
          </div>
        </main>
      </div>

      {showMockNotice && (
        <Toast
          type="info"
          message="Note: All existing data is mock data, so do not rely on it."
          onClose={() => setShowMockNotice(false)}
        />
      )}
    </div>
  );
};
