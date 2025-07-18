'use client';

import { ImportStatus } from '@prisma/client';
import { IMPORT_STATUS_LABELS, IMPORT_STATUS_COLORS } from '@/lib/types';

interface ImportStatusBadgeProps {
  status: ImportStatus;
  size?: 'sm' | 'md' | 'lg';
}

export function ImportStatusBadge({ status, size = 'md' }: ImportStatusBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  const getStatusIcon = (status: ImportStatus) => {
    switch (status) {
      case 'PENDING':
        return (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'PROCESSING':
        return (
          <svg className="w-3 h-3 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        );
      case 'COMPLETED':
        return (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'FAILED':
        return (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      case 'CANCELLED':
        return (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <span 
      className={`
        inline-flex items-center space-x-1 rounded-full font-medium
        ${sizeClasses[size]}
      `}
      style={{
        backgroundColor: `${IMPORT_STATUS_COLORS[status]}20`,
        color: IMPORT_STATUS_COLORS[status],
        border: `1px solid ${IMPORT_STATUS_COLORS[status]}40`
      }}
    >
      {getStatusIcon(status)}
      <span>{IMPORT_STATUS_LABELS[status]}</span>
    </span>
  );
}