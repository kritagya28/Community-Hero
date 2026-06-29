import React from 'react';
import { useApp } from '../context/AppContext';

export default function Profile() {
  const { user } = useApp();

  if (!user) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <p className="text-on-surface-variant font-medium">Loading profile...</p>
      </div>
    );
  }

  // Calculate XP percentage
  const xpPercentage = Math.round((user.xp / user.totalXP) * 100);

  return (
    <div className="max-w-2xl mx-auto px-container-margin py-stack-lg space-y-section-gap">
      
      {/* User Identity & Rank */}
      <section className="mt-stack-md flex flex-col gap-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary p-0.5 shadow-sm">
            <img 
              className="w-full h-full object-cover rounded-full" 
              src={user.avatar} 
              alt={user.name} 
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200';
              }}
            />
          </div>
          <div>
            <h2 className="font-headline-md text-headline-md font-bold text-on-surface">{user.name}</h2>
            <div className="flex items-center gap-2 text-primary mt-1">
              <span className="material-symbols-outlined text-xl fill-icon">workspace_premium</span>
              <span className="font-label-md text-label-md font-bold">Level {user.level} Civic Hero</span>
            </div>
          </div>
        </div>

        {/* Progress Card */}
        <div className="bg-surface-container-lowest border border-outline-variant/20 rounded-xl p-6 shadow-sm">
          <div className="flex justify-between items-end mb-4">
            <div>
              <span className="font-label-sm text-label-sm text-on-surface-variant block mb-1 font-semibold tracking-wider">XP PROGRESS</span>
              <span className="font-headline-sm text-headline-sm font-bold text-on-surface">
                {user.xp.toLocaleString()} / {user.totalXP.toLocaleString()} XP
              </span>
            </div>
            <span className="font-label-md text-label-md text-primary font-bold">{xpPercentage}%</span>
          </div>
          <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
            <div 
              style={{ width: `${xpPercentage}%` }} 
              className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
            ></div>
          </div>
          <p className="font-label-sm text-label-sm text-on-surface-variant mt-4 font-medium">
            {(user.totalXP - user.xp).toLocaleString()} XP until you reach Level {user.level + 1} Guardian.
          </p>
        </div>
      </section>

      {/* Metric Grid */}
      <section className="space-y-stack-sm">
        <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Civic Accomplishments</h3>
        <div className="grid grid-cols-2 gap-gutter">
          <div className="bg-surface-container-lowest border border-outline-variant/20 rounded-xl p-6 flex flex-col gap-2 shadow-sm">
            <span className="material-symbols-outlined text-primary text-3xl">assignment_turned_in</span>
            <div className="mt-2">
              <h3 className="font-display-lg-mobile text-display-lg-mobile font-bold text-on-surface">{user.totalReports}</h3>
              <p className="font-label-md text-label-md text-on-surface-variant font-semibold mt-1">Total Reports</p>
            </div>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant/20 rounded-xl p-6 flex flex-col gap-2 shadow-sm">
            <span className="material-symbols-outlined text-primary text-3xl">verified</span>
            <div className="mt-2">
              <h3 className="font-display-lg-mobile text-display-lg-mobile font-bold text-on-surface">{user.verifications}</h3>
              <p className="font-label-md text-label-md text-on-surface-variant font-semibold mt-1">Verifications</p>
            </div>
          </div>
        </div>
      </section>

      {/* Achievement Bento */}
      <section className="space-y-stack-md">
        <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Recent Impact Badges</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
          {/* Achievement Card 1 */}
          <div className="bg-surface-container-lowest border border-outline-variant/20 rounded-xl p-4 flex gap-4 items-center border-l-4 border-primary shadow-sm">
            <div className="w-12 h-12 bg-primary-container rounded-lg flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-on-primary-container">speed</span>
            </div>
            <div>
              <h4 className="font-label-md text-label-md font-bold text-on-surface">First Responder</h4>
              <p className="font-label-sm text-label-sm text-on-surface-variant font-medium mt-0.5">Reported a hazard within 10 mins.</p>
            </div>
          </div>
          {/* Achievement Card 2 */}
          <div className="bg-surface-container-lowest border border-outline-variant/20 rounded-xl p-4 flex gap-4 items-center border-l-4 border-tertiary shadow-sm">
            <div className="w-12 h-12 bg-tertiary-fixed rounded-lg flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-tertiary">task_alt</span>
            </div>
            <div>
              <h4 className="font-label-md text-label-md font-bold text-on-surface">Issue Resolved</h4>
              <p className="font-label-sm text-label-sm text-on-surface-variant font-medium mt-0.5">Pothole on Main St. fixed via your report.</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
