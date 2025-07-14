'use client';

import { useState, useMemo, useCallback } from 'react';
import { CustomerListItem } from '@/lib/types';
import { useDebounce } from '@/lib/hooks/useDebounce';

interface CustomerSelectorProps {
  customers: CustomerListItem[];
  selectedCustomers: CustomerListItem[];
  onCustomerSelect: (customerId: string, selected: boolean) => void;
}

export function CustomerSelector({ customers, selectedCustomers, onCustomerSelect }: CustomerSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Memoize filtered customers to avoid re-filtering on every render
  const filteredCustomers = useMemo(() => {
    if (!debouncedSearchTerm.trim()) return customers;
    
    const term = debouncedSearchTerm.toLowerCase();
    return customers.filter(customer =>
      customer.companyName.toLowerCase().includes(term) ||
      customer.contactPerson?.toLowerCase().includes(term) ||
      customer.phone?.includes(term)
    );
  }, [customers, debouncedSearchTerm]);

  // Memoize selected customer IDs set for O(1) lookup
  const selectedIds = useMemo(() => {
    return new Set(selectedCustomers.map(c => c.id));
  }, [selectedCustomers]);

  const isSelected = useCallback((customerId: string) => {
    return selectedIds.has(customerId);
  }, [selectedIds]);

  const handleCustomerToggle = useCallback((customerId: string) => {
    const selected = isSelected(customerId);
    onCustomerSelect(customerId, !selected);
  }, [isSelected, onCustomerSelect]);

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <input
          type="text"
          placeholder="Müşteri ara..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
        />
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Selected Customers Summary - Mobile optimized */}
      {selectedCustomers.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-3 sm:p-4">
          <div className="text-sm font-semibold text-blue-900 mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="truncate">Seçili Müşteriler ({selectedCustomers.length})</span>
          </div>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {selectedCustomers.map((customer, index) => (
              <span
                key={customer.id}
                className="inline-flex items-center bg-white text-blue-800 text-xs sm:text-sm font-medium px-2 sm:px-3 py-1.5 rounded-lg shadow-sm border border-blue-200 max-w-full"
              >
                <span className="w-4 h-4 sm:w-5 sm:h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center mr-1.5 sm:mr-2 flex-shrink-0">
                  {index + 1}
                </span>
                <span className="truncate max-w-[120px] sm:max-w-none">
                  {customer.companyName}
                </span>
                <button
                  onClick={() => onCustomerSelect(customer.id, false)}
                  className="ml-1.5 sm:ml-2 text-blue-500 hover:text-blue-700 hover:bg-blue-100 rounded-full p-1 transition-colors touch-manipulation flex-shrink-0"
                >
                  <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Customer List - Mobile optimized */}
      <div className="max-h-96 overflow-y-auto space-y-2 sm:space-y-3">
        {filteredCustomers.length === 0 ? (
          <div className="text-center py-8 sm:py-12 text-gray-500">
            <svg className="w-10 h-10 sm:w-12 sm:h-12 text-gray-300 mx-auto mb-3 sm:mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <p className="text-base sm:text-lg font-medium text-gray-600 mb-1">
              {searchTerm ? 'Müşteri bulunamadı' : 'Müşteri bulunmuyor'}
            </p>
            <p className="text-sm text-gray-500">
              {searchTerm ? 'Arama kriterinizi değiştirmeyi deneyin' : 'Henüz müşteri eklenmemiş'}
            </p>
          </div>
        ) : (
          filteredCustomers.map((customer) => {
            const selected = isSelected(customer.id);
            const address = customer.address as { text: string };
            
            return (
              <div
                key={customer.id}
                className={`border-2 rounded-xl p-3 sm:p-4 cursor-pointer transition-all duration-200 touch-manipulation ${
                  selected
                    ? 'border-blue-500 bg-blue-50 shadow-md transform scale-[1.01] sm:scale-[1.02]'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50 hover:shadow-sm active:bg-gray-100'
                }`}
                onClick={() => handleCustomerToggle(customer.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center">
                      <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg border-2 flex items-center justify-center mr-3 sm:mr-4 transition-all flex-shrink-0 ${
                        selected ? 'bg-blue-600 border-blue-600 shadow-sm' : 'border-gray-300 hover:border-blue-400'
                      }`}>
                        {selected && (
                          <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm sm:text-base font-semibold text-gray-900 truncate">
                          {customer.companyName}
                        </h3>
                        {customer.contactPerson && (
                          <p className="text-xs sm:text-sm text-gray-600 truncate mt-0.5">
                            {customer.contactPerson}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="mt-2 space-y-1">
                      <div className="flex items-start text-xs sm:text-sm text-gray-600">
                        <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 mr-1.5 sm:mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="line-clamp-2 leading-tight">{address?.text || 'Adres bilgisi yok'}</span>
                      </div>
                      
                      {customer.phone && (
                        <div className="flex items-center text-xs sm:text-sm text-gray-600">
                          <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 mr-1.5 sm:mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          <span className="truncate">{customer.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {selected && (
                    <div className="ml-3 sm:ml-4 flex-shrink-0">
                      <span className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-xs sm:text-sm font-bold rounded-full shadow-lg">
                        {selectedCustomers.findIndex(c => c.id === customer.id) + 1}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Limit Warning */}
      {selectedCustomers.length >= 10 && (
        <div className={`border-l-4 rounded-lg p-4 ${
          selectedCustomers.length === 12 
            ? 'bg-red-50 border-red-400' 
            : 'bg-amber-50 border-amber-400'
        }`}>
          <div className="flex items-start">
            <svg className={`w-5 h-5 mr-3 mt-0.5 ${
              selectedCustomers.length === 12 ? 'text-red-500' : 'text-amber-500'
            }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.732 15.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <div>
              <h4 className={`font-semibold text-sm ${
                selectedCustomers.length === 12 ? 'text-red-800' : 'text-amber-800'
              }`}>
                {selectedCustomers.length === 12 ? 'Maksimum Sınır' : 'Uyarı'}
              </h4>
              <p className={`text-sm mt-1 ${
                selectedCustomers.length === 12 ? 'text-red-700' : 'text-amber-700'
              }`}>
                {selectedCustomers.length === 12 
                  ? 'Maksimum 12 durak sınırına ulaştınız. Daha fazla müşteri ekleyemezsiniz.'
                  : `${selectedCustomers.length}/12 - Maksimum durak sayısına yaklaşıyorsunuz.`
                }
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}