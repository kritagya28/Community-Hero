import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import ReportIssueDrawer from './ReportIssueDrawer';

export default function NavigationShell({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, setIsReportDrawerOpen, isReportDrawerOpen } = useApp();

  const currentPath = location.pathname;

  const navItems = [
    { name: 'Map', path: '/map', icon: 'map' },
    { name: 'Feed', path: '/feed', icon: 'dynamic_feed' },
    { name: 'Profile', path: '/profile', icon: 'person' },
  ];

  return (
    <div className="bg-background min-h-screen pb-28 flex flex-col">
      {/* Top Header */}
      <header className="w-full top-0 sticky flex justify-between items-center px-container-margin py-stack-md bg-background/80 backdrop-blur-md z-40 border-b border-outline-variant/20">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => {
              if (window.confirm("Do you want to sign out?")) {
                logout();
                navigate('/login');
              }
            }}
            className="material-symbols-outlined text-primary hover:opacity-80 transition-opacity scale-95 active:scale-90 transition-transform"
            title="Sign Out"
          >
            logout
          </button>
          <h1 className="font-headline-md text-headline-md font-bold text-primary cursor-pointer" onClick={() => navigate(user && user.role === 'admin' ? '/admin' : '/feed')}>
            Community Hero
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {user && user.role !== 'admin' && (
            <div className="flex items-center gap-2 bg-surface-container-high px-3 py-1 rounded-full text-label-sm font-semibold">
              <span className="material-symbols-outlined text-primary text-[16px] fill-icon">workspace_premium</span>
              <span className="text-on-secondary-container">Lvl {user.level}</span>
            </div>
          )}
          {user && user.role === 'admin' && (
            <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-label-sm font-bold">
              City Official Admin
            </div>
          )}
          <button className="material-symbols-outlined text-primary hover:opacity-80 transition-opacity scale-95 active:scale-90 transition-transform">
            notifications
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Report Issue Drawer Overlay */}
      {isReportDrawerOpen && <ReportIssueDrawer />}

      {/* Floating Action Button (FAB) */}
      {user && user.role !== 'admin' && (
        <button 
          onClick={() => setIsReportDrawerOpen(true)}
          className="fixed bottom-24 right-container-margin w-16 h-16 bg-primary text-on-primary rounded-full shadow-[0px_8px_24px_rgba(37,99,235,0.2)] flex items-center justify-center z-40 active:scale-90 hover:opacity-90 transition-all duration-200"
          title="Report New Issue"
        >
          <span className="material-symbols-outlined text-[32px]">add</span>
        </button>
      )}

      {/* Bottom Navigation Bar */}
      {user && user.role !== 'admin' && (
        <nav className="fixed bottom-0 w-full z-50 bg-surface dark:bg-surface border-t border-outline-variant/60 shadow-[0_-2px_10px_rgba(0,0,0,0.02)]">
          <div className="flex justify-around items-center px-4 py-2 pb-safe">
            {navItems.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <button
                  key={item.name}
                  onClick={() => navigate(item.path)}
                  className={`flex flex-col items-center justify-center px-4 py-1.5 rounded-full transition-all duration-200 ${
                    isActive 
                      ? 'bg-primary-container text-on-primary-container font-semibold scale-105' 
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  <span className={`material-symbols-outlined ${isActive ? 'fill-icon' : ''}`}>
                    {item.icon}
                  </span>
                  <span className="font-label-sm text-label-sm mt-0.5">{item.name}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
