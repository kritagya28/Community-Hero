import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Feed() {
  const { issues, verifyIssue, fetchIssues } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');

  const categories = ['All', 'Pothole', 'Street Light Out', 'Graffiti', 'Water Leak', 'Sidewalk Damage'];

  useEffect(() => {
    fetchIssues(filter);
  }, [filter]);

  const filteredIssues = issues;

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Resolved':
        return 'bg-green-100/90 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'In Progress':
        return 'bg-blue-100/90 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      default:
        return 'bg-surface-container-high/90 text-on-secondary-container';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Resolved':
        return 'task_alt';
      case 'In Progress':
        return 'potted_plant';
      default:
        return 'check_circle';
    }
  };

  const handleVerify = async (e, id) => {
    e.stopPropagation();
    const success = await verifyIssue(id);
    if (success) {
      // Option to show short success notification or sound
    }
  };

  return (
    <div className="px-container-margin py-stack-lg space-y-stack-lg max-w-4xl mx-auto">
      {/* Header Info */}
      <section className="space-y-stack-sm mt-2">
        <h2 className="font-display-lg-mobile text-display-lg-mobile text-on-surface font-bold">Local Reports</h2>
        <p className="font-body-md text-body-md text-on-surface-variant font-medium">Stay updated with issues in your neighborhood.</p>
      </section>

      {/* Filter Horizontal Scroll */}
      <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-full font-label-md text-label-md transition-colors whitespace-nowrap ${
              filter === cat 
                ? 'bg-primary text-on-primary font-semibold' 
                : 'bg-surface-container-high text-on-secondary-container hover:bg-primary-container hover:text-on-primary-container'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Issues List */}
      <div className="space-y-stack-lg">
        {filteredIssues.length === 0 ? (
          <div className="text-center py-12 bg-surface-container-lowest rounded-xl border border-outline-variant/20 p-8 shadow-sm">
            <span className="material-symbols-outlined text-[64px] text-primary/35 mb-2">assignment_late</span>
            <p className="text-on-surface font-headline-sm font-semibold">No issues found</p>
            <p className="text-on-surface-variant text-body-md mt-1">Be the first to report an issue in this category!</p>
          </div>
        ) : (
          filteredIssues.map(issue => (
            <article 
              key={issue.id}
              onClick={() => navigate(`/issue/${issue.id}`)}
              className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm flex flex-col md:flex-row group transition-all active:scale-[0.99] hover:shadow-md cursor-pointer border border-outline-variant/10"
            >
              <div className="relative h-48 md:h-auto md:w-1/3 shrink-0 bg-surface-dim">
                <img 
                  className="w-full h-full object-cover" 
                  src={issue.imageUrl} 
                  alt={issue.title}
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1599740831243-c9a98633c0ef?auto=format&fit=crop&q=80&w=400';
                  }}
                />
                <div className="absolute top-3 left-3">
                  <span className={`${getStatusStyle(issue.status)} px-3 py-1 rounded-full font-semibold text-label-sm flex items-center gap-1 shadow-sm`}>
                    <span className="material-symbols-outlined text-[14px]">
                      {getStatusIcon(issue.status)}
                    </span>
                    {issue.status}
                  </span>
                </div>
              </div>

              <div className="p-stack-md flex flex-col justify-between flex-grow">
                <div className="space-y-stack-sm">
                  <div className="flex justify-between items-start gap-4">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold group-hover:text-primary transition-colors">
                      {issue.title}
                    </h3>
                    <span className="font-label-sm text-label-sm text-on-surface-variant shrink-0 mt-0.5">
                      {new Date(issue.reportedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[18px]">location_on</span>
                    <span className="font-label-md text-label-md font-semibold">{issue.address}</span>
                  </div>

                  <p className="font-body-md text-body-md text-on-surface-variant line-clamp-2 leading-relaxed">
                    {issue.description}
                  </p>
                </div>

                <div className="mt-stack-md flex items-center justify-between border-t border-outline-variant/10 pt-3">
                  <button 
                    onClick={(e) => handleVerify(e, issue.id)}
                    className="flex items-center gap-2 bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary px-4 py-2 rounded-lg font-semibold text-label-md transition-colors active:scale-95 shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[18px]">verified</span>
                    Verify ({issue.verifications})
                  </button>
                  <button 
                    onClick={() => navigate(`/issue/${issue.id}`)}
                    className="text-primary font-semibold text-label-md flex items-center gap-1 hover:underline"
                  >
                    Details
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
