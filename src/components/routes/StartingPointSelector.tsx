'use client';

import { CustomerListItem } from '@/lib/types';

interface StartingPointSelectorProps {
  customers: CustomerListItem[];
  selectedStartingPoint: string;
  onStartingPointChange: (startingPoint: string) => void;
}

export function StartingPointSelector({ 
  customers, 
  selectedStartingPoint, 
  onStartingPointChange 
}: StartingPointSelectorProps) {
  
  return (
    <div className="space-y-3">
      <div className="text-sm text-gray-600 mb-3">
        Rotanızın başlangıç noktasını seçin
      </div>

      {/* Current Location Option */}
      <label className="flex items-start space-x-3 cursor-pointer">
        <input
          type="radio"
          name="startingPoint"
          value="current"
          checked={selectedStartingPoint === 'current'}
          onChange={(e) => onStartingPointChange(e.target.value)}
          className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
        />
        <div className="flex-1">
          <div className="flex items-center">
            <svg className="w-4 h-4 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="font-medium text-gray-900">Mevcut Konumum</span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            GPS ile bulunduğum yerden başla (önerilen)
          </p>
        </div>
      </label>

      {/* Customer Location Options */}
      <div className="border-t border-gray-200 pt-3">
        <div className="text-xs font-medium text-gray-700 mb-2 uppercase tracking-wide">
          Müşteri Konumlarından Başla
        </div>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {customers.map((customer) => {
            const address = customer.address as { text: string };
            
            return (
              <label key={customer.id} className="flex items-start space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name="startingPoint"
                  value={customer.id}
                  checked={selectedStartingPoint === customer.id}
                  onChange={(e) => onStartingPointChange(e.target.value)}
                  className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 text-sm truncate">
                    {customer.companyName}
                  </div>
                  {customer.contactPerson && (
                    <div className="text-xs text-gray-600 truncate">
                      {customer.contactPerson}
                    </div>
                  )}
                  <div className="text-xs text-gray-500 line-clamp-1 mt-1">
                    {address?.text || 'Adres bilgisi yok'}
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Help Text */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
        <div className="flex items-start">
          <svg className="w-4 h-4 text-blue-600 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="text-xs text-blue-800">
            <strong>İpucu:</strong> Genellikle "Mevcut Konumum" seçeneği en verimli rotayı sağlar. 
            Belirli bir müşteriden başlamak istiyorsanız listeden seçebilirsiniz.
          </div>
        </div>
      </div>
    </div>
  );
}