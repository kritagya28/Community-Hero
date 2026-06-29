import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { GoogleMap, useJsApiLoader, MarkerF } from '@react-google-maps/api';

const LIBRARIES = ['places'];

export default function IssueDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { verifyIssue } = useApp();
  const [issue, setIssue] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [verifying, setVerifying] = useState(false);

  const API_URL = 'http://localhost:5000/api';

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    libraries: LIBRARIES
  });

  useEffect(() => {
    fetchIssueDetails();
  }, [id]);

  const fetchIssueDetails = async () => {
    try {
      const response = await fetch(`${API_URL}/issues/${id}`);
      const data = await response.json();
      if (data.success) {
        setIssue(data.issue);
      }
    } catch (err) {
      console.error("Failed to fetch issue details:", err);
    }
  };

  const handleVerify = async () => {
    if (verifying) return;
    setVerifying(true);
    
    // Call Context action
    const success = await verifyIssue(id);
    if (success) {
      // Re-fetch local state
      await fetchIssueDetails();
      setToastMessage("Thank you! Your verification helps the city prioritize repairs.");
      setTimeout(() => {
        setToastMessage('');
      }, 3500);
    } else {
      alert("Failed to verify issue.");
    }
    setVerifying(false);
  };

  if (!issue) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] gap-2">
        <span className="material-symbols-outlined animate-spin text-[32px] text-primary">sync</span>
        <p className="text-on-surface-variant font-medium">Loading issue details...</p>
      </div>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-container-margin py-stack-lg space-y-stack-lg pb-32">
      {/* Back navigation header */}
      <div className="flex items-center justify-between pb-2 border-b border-outline-variant/15">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-primary hover:opacity-80 transition-opacity font-semibold"
        >
          <span className="material-symbols-outlined">arrow_back</span>
          Back to Feed
        </button>
        <span className="text-on-surface-variant font-label-md">Issue #{issue.id}</span>
      </div>

      {/* Hero Section Image */}
      <section className="relative w-full aspect-[4/3] md:aspect-video rounded-2xl overflow-hidden shadow-sm border border-outline-variant/10 bg-surface-dim">
        <img 
          className="w-full h-full object-cover" 
          src={issue.imageUrl} 
          alt={issue.title}
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1599740831243-c9a98633c0ef?auto=format&fit=crop&q=80&w=600';
          }}
        />
        <div className="absolute bottom-4 left-4">
          <span className="px-3 py-1 bg-white/90 backdrop-blur text-primary text-label-md font-semibold rounded-full shadow-sm flex items-center gap-1">
            <span className="material-symbols-outlined text-[18px]">photo_camera</span>
            Reported {new Date(issue.reportedAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
          </span>
        </div>
      </section>

      {/* Basic Info Card */}
      <div className="bg-surface-container-lowest border border-outline-variant/10 rounded-xl p-stack-lg shadow-sm space-y-stack-md">
        <div className="flex justify-between items-start gap-4">
          <div>
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface leading-tight">
              {issue.title}
            </h2>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="px-2 py-0.5 bg-surface-container-high text-primary text-label-sm rounded-full font-bold uppercase tracking-wider">
                {issue.category}
              </span>
              <span className="text-on-surface-variant text-label-md font-semibold">
                {issue.priority} Priority
              </span>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <span className={`font-bold text-label-md flex items-center gap-1 ${issue.status === 'Resolved' ? 'text-green-600' : 'text-error'}`}>
              <span className="material-symbols-outlined text-[18px] fill-icon">
                {issue.status === 'Resolved' ? 'check_circle' : 'error'}
              </span>
              {issue.status}
            </span>
          </div>
        </div>

        <p className="text-on-surface-variant font-body-md leading-relaxed border-t border-outline-variant/10 pt-4">
          {issue.description}
        </p>
      </div>

      {/* Mini Map Location Pin */}
      <section className="space-y-stack-sm">
        <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Exact Location</h3>
        <div className="relative w-full h-48 rounded-xl overflow-hidden shadow-sm border border-outline-variant/30 group">
          {loadError ? (
            <div className="w-full h-full flex items-center justify-center bg-surface-container-low p-4">
              <p className="text-error font-medium">Failed to load Google Map.</p>
            </div>
          ) : isLoaded ? (
            <GoogleMap
              mapContainerStyle={{ width: '100%', height: '100%' }}
              zoom={15}
              center={{ lat: issue.latitude, lng: issue.longitude }}
              options={{
                disableDefaultUI: true,
                zoomControl: false
              }}
            >
              <MarkerF
                position={{ lat: issue.latitude, lng: issue.longitude }}
                title={issue.title}
              />
            </GoogleMap>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-surface-container-low gap-2">
              <span className="material-symbols-outlined animate-spin text-[24px] text-primary">sync</span>
              <p className="text-on-surface-variant text-label-md font-medium">Loading Map...</p>
            </div>
          )}
          <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-sm p-3 rounded-lg flex items-center justify-between">
            <span className="text-label-md font-semibold text-on-surface truncate pr-4">{issue.address}</span>
            <button 
              onClick={() => alert(`Opening coordinates: ${issue.latitude}, ${issue.longitude}`)}
              className="text-primary text-label-sm font-bold flex items-center gap-1 hover:underline shrink-0"
            >
              OPEN MAPS
              <span className="material-symbols-outlined text-[14px]">open_in_new</span>
            </button>
          </div>
        </div>
      </section>

      {/* Activity Timeline */}
      <section className="space-y-stack-sm pt-2">
        <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Issue Activity</h3>
        <div className="space-y-6 relative ml-3 pt-3">
          {issue.timeline.map((step, idx) => (
            <div key={idx} className="relative pl-10">
              {idx < issue.timeline.length - 1 && (
                <div className="w-0.5 bg-outline-variant absolute top-[24px] bottom-[-24px] left-[11px]"></div>
              )}
              <div className={`absolute left-0 top-0 w-6 h-6 rounded-full bg-white border-2 flex items-center justify-center z-10 ${
                step.active ? 'border-primary bg-primary text-white fill-icon' : 'border-outline-variant'
              }`}>
                {step.type === 'submit' && <span className="material-symbols-outlined text-[14px]">check</span>}
                {step.type === 'confirm' && <span className="material-symbols-outlined text-[14px]">group</span>}
                {step.type === 'status' && <div className={`w-2 h-2 rounded-full ${step.active ? 'bg-white' : 'bg-outline-variant'}`}></div>}
              </div>
              <div className="pb-2">
                <p className={`font-semibold text-label-md ${step.active ? 'text-on-surface' : 'text-on-surface-variant'}`}>{step.title}</p>
                <p className="text-on-surface-variant text-label-sm mt-0.5">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Verify Action Bar */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 px-container-margin pb-safe bg-gradient-to-t from-background via-background to-transparent pt-12">
        <div className="max-w-3xl mx-auto pb-4">
          <button 
            onClick={handleVerify}
            disabled={verifying}
            className={`w-full h-14 rounded-full font-bold text-body-lg shadow-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-all ${
              issue.status === 'Resolved' 
                ? 'bg-green-600 text-white cursor-default'
                : 'bg-primary text-on-primary hover:opacity-90'
            }`}
          >
            <span className="material-symbols-outlined">
              {issue.status === 'Resolved' ? 'check_circle' : 'verified'}
            </span>
            {verifying ? 'Verifying...' : (issue.status === 'Resolved' ? 'Resolved & Verified' : 'Verify This Issue')}
          </button>
        </div>
      </footer>

      {/* Verification Success Toast */}
      {toastMessage && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface px-6 py-3 rounded-full text-label-md shadow-lg z-50 animate-[slideUp_0.3s_ease]">
          {toastMessage}
        </div>
      )}
    </main>
  );
}
