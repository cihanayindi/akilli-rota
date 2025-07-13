'use client';

import { useState } from 'react';
import { CustomerListItem } from '@/lib/types';

interface CustomerSelectorProps {
  customers: CustomerListItem[];
  selectedCustomers: CustomerListItem[];
  onCustomerSelect: (customerId: string, selected: boolean) => void;
}

export function CustomerSelector({ customers, selectedCustomers, onCustomerSelect }: CustomerSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCustomers = customers.filter(customer =>
    customer.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone?.includes(searchTerm)
  );

  const isSelected = (customerId: string) => {
    return selectedCustomers.some(c => c.id === customerId);
  };

  const handleCustomerToggle = (customerId: string) => {
    const selected = isSelected(customerId);
    onCustomerSelect(customerId, !selected);
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <input
          type="text"
          placeholder="Müşteri ara..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
        />
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Selected Customers Summary */}
      {selectedCustomers.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="text-sm font-medium text-blue-800 mb-2">
            Seçili Müşteriler ({selectedCustomers.length})
          </div>
          <div className="flex flex-wrap gap-1">
            {selectedCustomers.map((customer, index) => (
              <span
                key={customer.id}
                className="inline-flex items-center bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded"
              >
                {index + 1}. {customer.companyName}
                <button
                  onClick={() => onCustomerSelect(customer.id, false)}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Customer List */}
      <div className="max-h-96 overflow-y-auto space-y-2">
        {filteredCustomers.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {searchTerm ? 'Arama kriterine uygun müşteri bulunamadı' : 'Müşteri bulunmuyor'}
          </div>
        ) : (
          filteredCustomers.map((customer) => {
            const selected = isSelected(customer.id);
            const address = customer.address as { text: string };
            
            return (
              <div
                key={customer.id}
                className={`border rounded-lg p-3 cursor-pointer transition-all ${
                  selected
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
                onClick={() => handleCustomerToggle(customer.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center">
                      <div className={`w-4 h-4 rounded border-2 flex items-center justify-center mr-3 ${
                        selected ? 'bg-blue-600 border-blue-600' : 'border-gray-300'
                      }`}>
                        {selected && (
                          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {customer.companyName}
                        </h3>
                        {customer.contactPerson && (
                          <p className="text-xs text-gray-600 truncate">
                            {customer.contactPerson}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="mt-1 text-xs text-gray-500 line-clamp-2">
                      {address?.text || 'Adres bilgisi yok'}
                    </div>
                    
                    {customer.phone && (
                      <div className="mt-1 text-xs text-gray-500">
                        📞 {customer.phone}
                      </div>
                    )}
                  </div>
                  
                  {selected && (
                    <div className="ml-2 flex-shrink-0">
                      <span className="inline-flex items-center justify-center w-6 h-6 bg-blue-600 text-white text-xs font-bold rounded-full">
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
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-center">
            <svg className="w-4 h-4 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.732 15.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <span className="text-yellow-800 text-xs">
              {selectedCustomers.length === 12 
                ? 'Maksimum durak sayısına ulaştınız (12/12)'
                : `Maksimum durak sayısına yaklaşıyorsunuz (${selectedCustomers.length}/12)`
              }
            </span>
          </div>
        </div>
      )}
    </div>
  );
}