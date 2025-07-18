'use client';

import { CustomerPriority, RoutePriority, PRIORITY_LABELS, PRIORITY_COLORS } from '@/lib/types';

interface PriorityBadgeProps {
  priority: CustomerPriority | RoutePriority;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline';
}

export function PriorityBadge({ 
  priority, 
  size = 'md', 
  variant = 'default' 
}: PriorityBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base'
  };

  const getColorClasses = () => {
    const baseColor = PRIORITY_COLORS[priority];
    
    if (variant === 'outline') {
      const colorMap = {
        LOW: 'border-gray-300 text-gray-700 bg-white',
        NORMAL: 'border-blue-300 text-blue-700 bg-blue-50',
        HIGH: 'border-orange-300 text-orange-700 bg-orange-50',
        URGENT: 'border-red-300 text-red-700 bg-red-50'
      };
      return `border ${colorMap[priority]}`;
    }

    const colorMap = {
      LOW: 'bg-gray-100 text-gray-800',
      NORMAL: 'bg-blue-100 text-blue-800',
      HIGH: 'bg-orange-100 text-orange-800',
      URGENT: 'bg-red-100 text-red-800'
    };

    return colorMap[priority];
  };

  return (
    <span 
      className={`
        inline-flex items-center rounded-full font-medium
        ${sizeClasses[size]}
        ${getColorClasses()}
      `}
    >
      {PRIORITY_LABELS[priority]}
    </span>
  );
}

// Priority indicator with icon
export function PriorityIcon({ priority }: { priority: CustomerPriority | RoutePriority }) {
  const getIcon = () => {
    switch (priority) {
      case 'URGENT':
        return '🚨';
      case 'HIGH':
        return '🔥';
      case 'NORMAL':
        return '📋';
      case 'LOW':
        return '📝';
      default:
        return '📋';
    }
  };

  return (
    <span 
      className="inline-flex items-center justify-center w-5 h-5 text-sm"
      title={PRIORITY_LABELS[priority]}
    >
      {getIcon()}
    </span>
  );
}

// Priority selector dropdown
interface PrioritySelectorProps {
  value: CustomerPriority | RoutePriority;
  onChange: (priority: CustomerPriority | RoutePriority) => void;
  type?: 'customer' | 'route';
  size?: 'sm' | 'md' | 'lg';
}

export function PrioritySelector({ 
  value, 
  onChange, 
  type = 'customer',
  size = 'md' 
}: PrioritySelectorProps) {
  const priorities = ['LOW', 'NORMAL', 'HIGH', 'URGENT'] as const;
  
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-2 text-sm',
    lg: 'px-4 py-2.5 text-base'
  };

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as CustomerPriority | RoutePriority)}
      className={`
        border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500
        ${sizeClasses[size]}
      `}
    >
      {priorities.map((priority) => (
        <option key={priority} value={priority}>
          {PRIORITY_LABELS[priority]}
        </option>
      ))}
    </select>
  );
}