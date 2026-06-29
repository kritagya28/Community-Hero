import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import NavigationShell from './components/NavigationShell';

import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import Feed from './pages/Feed';
import MapDashboard from './pages/MapDashboard';
import Profile from './pages/Profile';
import IssueDetails from './pages/IssueDetails';
import MunicipalDashboard from './pages/MunicipalDashboard';

// Route Wrapper to handle Navbar presentation and Auth checks
function AppRoutes() {
  const { isAuthenticated, user } = useApp();
  const location = useLocation();

  // Pages that do NOT require the main NavigationShell layout
  const noShellPaths = ['/login', '/onboarding'];
  const showShell = !noShellPaths.includes(location.pathname);

  const onboarded = localStorage.getItem('ch_onboarded') === 'true';
  const isAdmin = user && user.role === 'admin';

  if (!isAuthenticated && location.pathname !== '/login') {
    return <Navigate to="/login" replace />;
  }

  if (isAuthenticated && location.pathname === '/login') {
    return <Navigate to={isAdmin ? "/admin" : (onboarded ? "/feed" : "/onboarding")} replace />;
  }

  // Redirect admin users to /admin if they attempt to view citizen pages
  if (isAuthenticated && isAdmin && (location.pathname === '/feed' || location.pathname === '/map' || location.pathname === '/onboarding' || location.pathname === '/')) {
    return <Navigate to="/admin" replace />;
  }

  // Redirect citizen users to /feed if they attempt to view the admin dashboard
  if (isAuthenticated && !isAdmin && location.pathname === '/admin') {
    return <Navigate to="/feed" replace />;
  }

  const routesContent = (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/feed" element={<Feed />} />
      <Route path="/map" element={<MapDashboard />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/issue/:id" element={<IssueDetails />} />
      <Route path="/admin" element={<MunicipalDashboard />} />
      <Route path="*" element={<Navigate to={isAuthenticated ? (isAdmin ? "/admin" : "/feed") : "/login"} replace />} />
    </Routes>
  );

  if (showShell) {
    return <NavigationShell>{routesContent}</NavigationShell>;
  }

  return routesContent;
}

export default function App() {
  return (
    <Router>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </Router>
  );
}
