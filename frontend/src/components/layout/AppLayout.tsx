import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { BottomNav } from './BottomNav';

export const AppLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FFFBFE] text-[#1C1B1F] flex flex-col relative overflow-x-hidden">
      {/* Decorative Organic Blur Shapes (Material You Ambient Depth) */}
      <div className="fixed top-10 right-10 w-96 h-96 bg-[#6750A4]/10 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="fixed bottom-10 left-10 w-80 h-80 bg-[#7D5260]/10 rounded-full blur-3xl pointer-events-none z-0" />

      <div className="flex-1 flex flex-col min-w-0 z-10">
        <Navbar />
        <main className="flex-1 p-4 sm:p-6 md:p-8 pb-28 max-w-7xl w-full mx-auto animate-fadeIn">
          <Outlet />
        </main>
      </div>

      {/* Floating Material You Pill Navigation Dock */}
      <BottomNav />
    </div>
  );
};
