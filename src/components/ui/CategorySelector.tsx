'use client';

import { useState, useEffect } from 'react';
import { CustomerCategory } from '@prisma/client';

interface CategorySelectorProps {
  value?: string;
  onChange: (categoryId: string | undefined) => void;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  allowClear?: boolean;
  required?: boolean;
}

export function CategorySelector({
  value,
  onChange,
  placeholder = "Kategori seçin",
  size = 'md',
  allowClear = true,
  required = false
}: CategorySelectorProps) {
  const [categories, setCategories] = useState<CustomerCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/customer-categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      
      const data = await response.json();
      setCategories(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-2 text-sm',
    lg: 'px-4 py-2.5 text-base'
  };

  if (loading) {
    return (
      <div className={`border border-gray-300 rounded-md bg-gray-50 ${sizeClasses[size]}`}>
        <span className="text-gray-500">Kategoriler yükleniyor...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`border border-red-300 rounded-md bg-red-50 ${sizeClasses[size]}`}>
        <span className="text-red-600">Hata: {error}</span>
      </div>
    );
  }

  return (
    <select
      value={value || ''}
      onChange={(e) => onChange(e.target.value || undefined)}
      className={`
        border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500
        ${sizeClasses[size]}
        ${!value && !required ? 'text-gray-500' : ''}
      `}
      required={required}
    >
      {(allowClear || !required) && (
        <option value="">{placeholder}</option>
      )}
      {categories.map((category) => (
        <option key={category.id} value={category.id}>
          {category.name}
        </option>
      ))}
    </select>
  );
}

// Category Badge component
interface CategoryBadgeProps {
  category: CustomerCategory;
  size?: 'sm' | 'md' | 'lg';
  showCount?: boolean;
  count?: number;
}

export function CategoryBadge({ 
  category, 
  size = 'md', 
  showCount = false,
  count 
}: CategoryBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base'
  };

  const bgColor = category.color || '#3B82F6';
  const isLight = isLightColor(bgColor);
  const textColor = isLight ? '#1F2937' : '#FFFFFF';

  return (
    <span 
      className={`
        inline-flex items-center rounded-full font-medium
        ${sizeClasses[size]}
      `}
      style={{ 
        backgroundColor: bgColor + '20', // 20% opacity
        color: bgColor,
        border: `1px solid ${bgColor}30`
      }}
    >
      {category.name}
      {showCount && count !== undefined && (
        <span className="ml-1 text-xs opacity-75">({count})</span>
      )}
    </span>
  );
}

// Category Color Picker
interface CategoryColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

export function CategoryColorPicker({ value, onChange }: CategoryColorPickerProps) {
  const predefinedColors = [
    '#3B82F6', // Blue
    '#10B981', // Green
    '#F59E0B', // Orange
    '#EF4444', // Red
    '#8B5CF6', // Purple
    '#06B6D4', // Cyan
    '#84CC16', // Lime
    '#F97316', // Orange
    '#EC4899', // Pink
    '#6B7280', // Gray
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-5 gap-2">
        {predefinedColors.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => onChange(color)}
            className={`
              w-8 h-8 rounded-full border-2 transition-all
              ${value === color ? 'border-gray-400 scale-110' : 'border-gray-200 hover:border-gray-300'}
            `}
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>
      
      <div className="flex items-center space-x-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded border border-gray-300 cursor-pointer"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-3 py-1 border border-gray-300 rounded-md text-sm"
          placeholder="#3B82F6"
          pattern="^#[0-9A-Fa-f]{6}$"
        />
      </div>
    </div>
  );
}

// Helper function to determine if a color is light
function isLightColor(color: string): boolean {
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 155;
}