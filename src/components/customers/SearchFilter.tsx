'use client';

import { useState } from 'react';
import { debounce } from '@/lib/utils';
import { CustomerPriority } from '@/lib/types';
import { CategorySelector } from '@/components/ui/CategorySelector';

interface SearchFilterProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  priority?: CustomerPriority;
  onPriorityChange?: (priority: CustomerPriority | undefined) => void;
  categoryId?: string;
  onCategoryChange?: (categoryId: string | undefined) => void;
  showFilters?: boolean;
}

export function SearchFilter({ 
  searchTerm, 
  onSearchChange, 
  priority, 
  onPriorityChange, 
  categoryId, 
  onCategoryChange,
  showFilters = true 
}: SearchFilterProps) {
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const debouncedSearch = debounce((term: string) => {
    onSearchChange(term);
  }, 300);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalSearchTerm(value);
    debouncedSearch(value);
  };

  const clearSearch = () => {
    setLocalSearchTerm('');
    onSearchChange('');
  };

  const clearAllFilters = () => {
    setLocalSearchTerm('');
    onSearchChange('');
    onPriorityChange?.(undefined);
    onCategoryChange?.(undefined);
  };

  const hasActiveFilters = localSearchTerm || priority || categoryId;

  const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    console.log('Priority changed to:', value); // Debug log
    if (value === '') {
      onPriorityChange?.(undefined);
    } else {
      onPriorityChange?.(value as CustomerPriority);
    }
  };

  return (
    <div className="space-y-4">
      {/* Main search bar */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-md">
          <div className="relative">
            <input
              type="text"
              placeholder="Şirket adı, kişi veya telefon ile ara..."
              value={localSearchTerm}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {localSearchTerm && (
              <button
                onClick={clearSearch}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Filter toggle button */}
        {showFilters && (
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`
              px-4 py-2 border border-gray-300 rounded-md text-sm font-medium transition-colors
              ${showAdvancedFilters 
                ? 'bg-blue-50 text-blue-700 border-blue-300' 
                : 'bg-white text-gray-700 hover:bg-gray-50'
              }
            `}
          >
            <div className="flex items-center space-x-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
              </svg>
              <span>Filtreler</span>
              {hasActiveFilters && (
                <span className="bg-blue-600 text-white text-xs rounded-full px-2 py-0.5">
                  {[localSearchTerm, priority, categoryId].filter(Boolean).length}
                </span>
              )}
            </div>
          </button>
        )}

        {/* Clear all filters button */}
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
          >
            Temizle
          </button>
        )}
      </div>

      {/* Advanced filters */}
      {showFilters && showAdvancedFilters && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Öncelik Seviyesi
              </label>
              <div className="flex items-center space-x-2">
                <select
                  value={priority || ''}
                  onChange={handlePriorityChange}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Tümü</option>
                  <option value="LOW">Düşük</option>
                  <option value="NORMAL">Normal</option>
                  <option value="HIGH">Yüksek</option>
                  <option value="URGENT">Acil</option>
                </select>
                {priority && (
                  <button
                    onClick={() => onPriorityChange?.(undefined)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kategori
              </label>
              <div className="flex items-center space-x-2">
                <CategorySelector
                  value={categoryId}
                  onChange={onCategoryChange}
                  placeholder="Tümü"
                  size="sm"
                  allowClear={true}
                />
                {categoryId && (
                  <button
                    onClick={() => onCategoryChange?.(undefined)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}