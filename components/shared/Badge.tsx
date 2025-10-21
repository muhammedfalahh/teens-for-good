import React from 'react';
import { ActivityStatus, KycStatus } from '../../types';
import { CheckCircleIcon, ClockIcon, XCircleIcon } from '../Icons';

interface BadgeProps {
  status: ActivityStatus | KycStatus;
}

// Moved statusConfig outside the component to prevent it from being
// recreated on every render. This improves performance and stability.
const statusConfig: Record<string, { text: string; color: string; icon: React.ReactElement }> = {
  'pending': { text: 'Pending', color: 'bg-yellow-400/20 text-yellow-700', icon: <ClockIcon className="w-4 h-4" /> },
  'approved': { text: 'Approved', color: 'bg-green-400/20 text-green-700', icon: <CheckCircleIcon className="w-4 h-4" /> },
  'verified': { text: 'Verified', color: 'bg-green-400/20 text-green-700', icon: <CheckCircleIcon className="w-4 h-4" /> },
  'rejected': { text: 'Rejected', color: 'bg-red-400/20 text-red-700', icon: <XCircleIcon className="w-4 h-4" /> },
};

const Badge: React.FC<BadgeProps> = ({ status }) => {
  const config = statusConfig[status];

  // A fallback to prevent crashing if an unexpected status is passed.
  if (!config) {
    return null; 
  }

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${config.color}`}>
      {config.icon}
      <span className="ml-1.5">{config.text}</span>
    </span>
  );
};

export default Badge;