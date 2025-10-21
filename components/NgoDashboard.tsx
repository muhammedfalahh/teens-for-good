import React, { useState } from 'react';
import type { User, Activity } from '../types';
import Card from './shared/Card';

interface NgoDashboardProps {
  pendingKycUsers: User[];
  pendingActivities: Activity[];
  findUserById: (id: number) => User | undefined;
  onApproveKyc: (userId: number) => void;
  onRejectKyc: (userId: number) => void;
  onApproveActivity: (activityId: number) => void;
  onRejectActivity: (activityId: number) => void;
}

type NgoView = 'kyc' | 'activities';

const ActionButton: React.FC<{onClick: () => void, children: React.ReactNode, variant: 'approve' | 'reject'}> = ({onClick, children, variant}) => {
    const baseClasses = "px-4 py-2 text-sm font-semibold text-white rounded-lg shadow-sm transition-opacity";
    const variantClasses = variant === 'approve' ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700";
    return <button onClick={onClick} className={`${baseClasses} ${variantClasses}`}>{children}</button>
};

const NavButton: React.FC<{
  targetView: NgoView;
  activeView: NgoView;
  label: string;
  count: number;
  onClick: (view: NgoView) => void;
}> = ({ targetView, activeView, label, count, onClick }) => (
  <button
    onClick={() => onClick(targetView)}
    className={`relative px-4 py-2 text-sm font-semibold rounded-full transition-all duration-300 ${
      activeView === targetView
        ? 'bg-white text-[var(--primary-accent)] shadow-md'
        : 'text-[var(--text-secondary)] hover:bg-white/50'
    }`}
  >
    {label}
    {count > 0 && (
        <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white shadow">
            {count}
        </span>
    )}
  </button>
);

const KycVerificationQueue: React.FC<{ users: User[], onApprove: (id: number) => void, onReject: (id: number) => void }> = ({ users, onApprove, onReject }) => (
  <div className="space-y-6">
    <h2 className="text-3xl font-bold tracking-tight">Pending KYC Verifications</h2>
    {users.length === 0 ? <p className="text-[var(--text-secondary)]">No pending KYC requests.</p> : null}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {users.map(user => (
        <Card key={user.id} className="flex flex-col">
          <div className="p-6 flex-grow">
            <div className="flex items-center space-x-4">
              <img className="h-16 w-16 rounded-full object-cover shadow-md border-2 border-white" src={user.profile_photo_url} alt={user.name} />
              <div>
                <h3 className="text-xl font-bold">{user.name}, {user.age}</h3>
                <p className="text-sm text-[var(--text-secondary)]">{user.email}</p>
                <p className="text-sm text-[var(--text-secondary)]">Parent: {user.parent_email}</p>
              </div>
            </div>
            <div className="mt-4">
              <h4 className="font-semibold text-sm text-[var(--text-secondary)] mb-2">Government ID</h4>
              <img src={user.govt_id_url} alt="Government ID" className="rounded-lg w-full h-auto object-contain border" />
            </div>
          </div>
          <div className="bg-gray-500/10 p-4 flex justify-end space-x-2 rounded-b-2xl">
            <ActionButton onClick={() => onReject(user.id)} variant="reject">Reject</ActionButton>
            <ActionButton onClick={() => onApprove(user.id)} variant="approve">Approve</ActionButton>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

const ActivityVerificationQueue: React.FC<{ activities: Activity[], findUserById: (id: number) => User | undefined, onApprove: (id: number) => void, onReject: (id: number) => void }> = ({ activities, findUserById, onApprove, onReject }) => (
  <div className="space-y-6">
    <h2 className="text-3xl font-bold tracking-tight">Pending Activity Verifications</h2>
    {activities.length === 0 ? <p className="text-[var(--text-secondary)]">No pending activities to verify.</p> : null}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {activities.map(activity => {
        const user = findUserById(activity.user_id);
        return (
          <Card key={activity.id} className="flex flex-col">
            <div className="p-6 flex-grow">
              <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-[var(--text-secondary)]">{activity.category}</p>
                    <h3 className="text-xl font-bold">{activity.title}</h3>
                    <p className="text-sm mt-2 text-[var(--text-secondary)]">{activity.description}</p>
                  </div>
                  {user && (
                    <div className="text-right flex-shrink-0 ml-4 flex flex-col items-center">
                      <img src={user.profile_photo_url} alt={user.name} className="w-14 h-14 rounded-full shadow-md border-2 border-white" />
                      <p className="text-sm font-semibold mt-1">{user.name}</p>
                    </div>
                  )}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                      <h4 className="font-semibold text-sm mb-1 text-[var(--text-secondary)]">Proof of Work</h4>
                      <img src={activity.proof_photo_url} alt="Proof" className="rounded-lg w-full h-48 object-cover border" />
                  </div>
                   <div>
                      <h4 className="font-semibold text-sm mb-1 text-[var(--text-secondary)]">Selfie Proof</h4>
                      <img src={activity.selfie_photo_url} alt="Selfie" className="rounded-lg w-full h-48 object-cover border" />
                  </div>
              </div>
            </div>
            <div className="bg-gray-500/10 p-4 flex justify-end space-x-2 rounded-b-2xl">
              <ActionButton onClick={() => onReject(activity.id)} variant="reject">Reject</ActionButton>
              <ActionButton onClick={() => onApprove(activity.id)} variant="approve">Approve</ActionButton>
            </div>
          </Card>
        );
      })}
    </div>
  </div>
);

const NgoDashboard: React.FC<NgoDashboardProps> = (props) => {
  const [view, setView] = useState<NgoView>('kyc');
  
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
       <div className="flex justify-center mb-8">
        <div className="flex space-x-2 bg-gray-500/10 p-1.5 rounded-full">
            <NavButton 
                targetView="kyc" 
                activeView={view} 
                onClick={setView} 
                label="KYC Verification" 
                count={props.pendingKycUsers.length}
            />
            <NavButton 
                targetView="activities" 
                activeView={view} 
                onClick={setView} 
                label="Activity Verification" 
                count={props.pendingActivities.length}
            />
        </div>
      </div>

      <div className="animate-fadeIn" key={view}>
        {view === 'kyc' ? (
            <KycVerificationQueue users={props.pendingKycUsers} onApprove={props.onApproveKyc} onReject={props.onRejectKyc} />
        ) : (
            <ActivityVerificationQueue activities={props.pendingActivities} findUserById={props.findUserById} onApprove={props.onApproveActivity} onReject={props.onRejectActivity} />
        )}
      </div>
    </div>
  );
};

export default NgoDashboard;