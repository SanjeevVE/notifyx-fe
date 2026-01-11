import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'gray';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'gray',
  className = '',
}) => {
  const variantClasses = {
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    gray: 'badge-gray',
  };

  return (
    <span className={`badge ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
};

interface StatusBadgeProps {
  status: 'draft' | 'scheduled' | 'sending' | 'completed' | 'failed' | 'paused' | 'sent' | 'pending' | 'bounced';
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const statusConfig = {
    draft: { variant: 'gray' as const, label: 'Draft' },
    scheduled: { variant: 'primary' as const, label: 'Scheduled' },
    sending: { variant: 'warning' as const, label: 'Sending' },
    completed: { variant: 'success' as const, label: 'Completed' },
    failed: { variant: 'danger' as const, label: 'Failed' },
    paused: { variant: 'warning' as const, label: 'Paused' },
    sent: { variant: 'success' as const, label: 'Sent' },
    pending: { variant: 'warning' as const, label: 'Pending' },
    bounced: { variant: 'danger' as const, label: 'Bounced' },
  };

  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
};
