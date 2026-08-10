import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { BottomNav } from './BottomNav';

export const AppLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#FFFBFE] text-[#1C1B1F] flex flex-col md:flex-row relative overflow-x-hidden">
      {/* Decorative Organic Blur Shapes (Material You Ambient Depth) */}
      <div className="fixed top-10 right-10 w-96 h-96 bg-[#6750A4]/10 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="fixed bottom-10 left-64 w-80 h-80 bg-[#7D5260]/10 rounded-full blur-3xl pointer-events-none z-0" />

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 md:pl-64 z-10">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 md:p-8 pb-28 max-w-7xl w-full mx-auto animate-fadeIn">
          <Outlet />
        </main>
      </div>

      {/* Floating Material You Pill Navigation Dock */}
      <BottomNav />
    </div>
  );
};
