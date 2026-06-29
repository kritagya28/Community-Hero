import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('ch_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('ch_token'));
  const [issues, setIssues] = useState([]);
  const [isReportDrawerOpen, setIsReportDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    if (token) {
      fetchIssues();
      fetchUserProfile();
    }
  }, [token]);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/user/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setUser(data.user);
        localStorage.setItem('ch_user', JSON.stringify(data.user));
      }
    } catch (err) {
      console.error("Failed to fetch user profile:", err);
    }
  };

  const fetchIssues = async (category) => {
    try {
      const url = category && category !== 'All' 
        ? `${API_URL}/issues?category=${encodeURIComponent(category)}` 
        : `${API_URL}/issues`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.success) {
        setIssues(data.issues);
      }
    } catch (err) {
      console.error("Failed to fetch issues from backend:", err);
    }
  };

  const loginWithGoogle = async (email, role) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/google-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role })
      });
      const data = await response.json();
      if (data.success) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('ch_user', JSON.stringify(data.user));
        localStorage.setItem('ch_token', data.token);
        setLoading(false);
        return data.user;
      } else {
        alert(data.message || "Google Sign-In failed");
      }
    } catch (err) {
      console.error("Google Sign-In backend connection failed:", err);
      alert("Connection to server failed. Please ensure the backend is running.");
    }
    setLoading(false);
    return null;
  };

  const loginWithEmail = async (email, password, role) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
      });
      const data = await response.json();
      if (data.success) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('ch_user', JSON.stringify(data.user));
        localStorage.setItem('ch_token', data.token);
        setLoading(false);
        return data.user;
      } else {
        alert(data.message || "Login failed");
      }
    } catch (err) {
      console.error("Email login connection failed:", err);
      alert("Connection to server failed. Please ensure the backend is running.");
    }
    setLoading(false);
    return null;
  };

  const registerWithEmail = async (email, password, role) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
      });
      const data = await response.json();
      if (data.success) {
        setLoading(false);
        return true;
      } else {
        alert(data.message || "Registration failed");
      }
    } catch (err) {
      console.error("Email registration connection failed:", err);
      alert("Connection to server failed. Please ensure the backend is running.");
    }
    setLoading(false);
    return false;
  };

  const submitIssue = async (formData) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/issues`, {
        method: 'POST',
        body: formData // Send as multipart/form-data
      });
      const data = await response.json();
      if (data.success) {
        // Update user stats (XP, reports count) returned from backend
        setUser(data.user);
        localStorage.setItem('ch_user', JSON.stringify(data.user));
        
        // Refresh issues list
        await fetchIssues();
        setIsReportDrawerOpen(false);
        setLoading(false);
        return data.issue;
      }
    } catch (err) {
      console.error("Failed to submit issue:", err);
    }
    setLoading(false);
    return null;
  };

  const verifyIssue = async (id) => {
    try {
      const response = await fetch(`${API_URL}/issues/${id}/verify`, {
        method: 'POST'
      });
      const data = await response.json();
      if (data.success) {
        // Update user stats (XP, verifications count) returned from backend
        setUser(data.user);
        localStorage.setItem('ch_user', JSON.stringify(data.user));

        // Update local issue state
        setIssues(prevIssues => 
          prevIssues.map(issue => issue.id === id ? data.issue : issue)
        );
        return true;
      }
    } catch (err) {
      console.error("Failed to verify issue:", err);
    }
    return false;
  };

  const updateIssueStatus = async (id, status) => {
    try {
      const response = await fetch(`${API_URL}/issues/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (data.success) {
        setIssues(prevIssues =>
          prevIssues.map(issue => issue.id === id ? { ...issue, status: data.issue.status, timeline: data.issue.timeline } : issue)
        );
        return true;
      }
    } catch (err) {
      console.error("Failed to update issue status:", err);
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('ch_user');
    localStorage.removeItem('ch_token');
  };

  return (
    <AppContext.Provider value={{
      user,
      token,
      issues,
      isReportDrawerOpen,
      setIsReportDrawerOpen,
      isAuthenticated: !!user,
      loginWithGoogle,
      loginWithEmail,
      registerWithEmail,
      submitIssue,
      verifyIssue,
      updateIssueStatus,
      logout,
      fetchIssues,
      loading
    }}>
      {children}
    </AppContext.Provider>
  );
};
