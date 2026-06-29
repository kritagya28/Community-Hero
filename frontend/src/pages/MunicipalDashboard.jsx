import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

export default function MunicipalDashboard() {
  const { issues, fetchIssues, updateIssueStatus } = useApp();
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchIssues();
  }, []);

  const handleStatusChange = async (issueId, newStatus) => {
    setUpdatingId(issueId);
    try {
      await updateIssueStatus(issueId, newStatus);
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'High':
      case 'Critical':
        return 'bg-red-50 text-red-700 border border-red-200/50';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border border-amber-200/50';
      default:
        return 'bg-slate-50 text-slate-600 border border-slate-200/50';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 font-sans">
      <div className="mb-10">
        <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-1 block">City Management Panel</span>
        <h2 className="text-3xl font-light text-slate-900 tracking-tight">Municipal Concern Requests</h2>
        <p className="text-slate-500 text-sm mt-1">Review, monitor, and update the status of community reported safety issues.</p>
      </div>

      <div className="bg-white border border-slate-100 rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.01)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Preview</th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Category</th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Location</th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Priority</th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 text-center">Verifications</th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Current Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {issues && issues.length > 0 ? (
                issues.map((issue) => (
                  <tr key={issue.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-100 bg-slate-50 shrink-0">
                        <img 
                          className="w-full h-full object-cover" 
                          src={issue.imageUrl || 'https://images.unsplash.com/photo-1599740831243-c9a98633c0ef?auto=format&fit=crop&q=80&w=400'} 
                          alt={issue.title}
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1599740831243-c9a98633c0ef?auto=format&fit=crop&q=80&w=400';
                          }}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900 text-sm">{issue.category}</div>
                      <div className="text-slate-400 text-xs mt-0.5 max-w-xs truncate">{issue.title}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-slate-600 text-sm font-medium">{issue.address || 'Unknown address'}</div>
                      <div className="text-slate-400 text-xs mt-0.5">Lat: {issue.latitude.toFixed(4)}, Lng: {issue.longitude.toFixed(4)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getPriorityStyle(issue.priority)}`}>
                        {issue.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-slate-600">
                      {issue.verifications}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <select
                          id={`status-select-${issue.id}`}
                          value={issue.status}
                          disabled={updatingId === issue.id}
                          onChange={(e) => handleStatusChange(issue.id, e.target.value)}
                          className={`text-sm rounded-lg border border-slate-200 px-3 py-1.5 outline-none font-semibold transition-all ${
                            issue.status === 'Resolved' 
                              ? 'bg-green-50 text-green-700 border-green-200/50' 
                              : issue.status === 'In Progress'
                              ? 'bg-blue-50 text-blue-700 border-blue-200/50'
                              : 'bg-slate-50 text-slate-700 border-slate-200/50'
                          }`}
                        >
                          <option value="Unresolved">Unresolved</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                        {updatingId === issue.id && (
                          <span className="material-symbols-outlined animate-spin text-[18px] text-slate-400">sync</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400 text-sm font-medium">
                    No community concerns reported yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
