'use client';

import { useState } from 'react';
import { Coordinates } from '@/lib/types';
import { ManualEntry } from './ManualEntry';
import { MapPicker } from './MapPicker';
import { LocationPicker } from './LocationPicker';

interface AddressInputProps {
  initialAddress?: {
    text: string;
    coordinates: Coordinates;
    method: 'manual' | 'map' | 'location';
  } | null;
  onAddressChange: (address: {
    text: string;
    coordinates: Coordinates;
    method: 'manual' | 'map' | 'location';
  } | null) => void;
}

type AddressMethod = 'manual' | 'map' | 'location';

export function AddressInput({ initialAddress, onAddressChange }: AddressInputProps) {
  const [activeMethod, setActiveMethod] = useState<AddressMethod>(
    initialAddress?.method || 'manual'
  );

  const methods = [
    {
      id: 'manual' as const,
      label: 'Manuel Giriş',
      description: 'Adresi yazarak girin',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      )
    },
    {
      id: 'map' as const,
      label: 'Haritada İşaretle',
      description: 'Haritada tıklayarak seçin',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
      )
    },
    {
      id: 'location' as const,
      label: 'Mevcut Konum',
      description: 'GPS ile bulunduğum yer',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Method Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {methods.map((method) => (
          <button
            key={method.id}
            type="button"
            onClick={() => setActiveMethod(method.id)}
            className={`p-4 border rounded-lg text-center transition-all ${
              activeMethod === method.id
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
            }`}
          >
            <div className="flex justify-center mb-2">
              {method.icon}
            </div>
            <div className="font-medium text-sm">{method.label}</div>
            <div className="text-xs text-gray-500 mt-1">{method.description}</div>
          </button>
        ))}
      </div>

      {/* Active Method Component */}
      <div className="border border-gray-200 rounded-lg p-6">
        {activeMethod === 'manual' && (
          <ManualEntry
            initialAddress={initialAddress?.method === 'manual' ? initialAddress : null}
            onAddressChange={(address) => 
              onAddressChange(address ? { ...address, method: 'manual' } : null)
            }
          />
        )}

        {activeMethod === 'map' && (
          <MapPicker
            initialAddress={initialAddress?.method === 'map' ? initialAddress : null}
            onAddressChange={(address) => 
              onAddressChange(address ? { ...address, method: 'map' } : null)
            }
          />
        )}

        {activeMethod === 'location' && (
          <LocationPicker
            initialAddress={initialAddress?.method === 'location' ? initialAddress : null}
            onAddressChange={(address) => 
              onAddressChange(address ? { ...address, method: 'location' } : null)
            }
          />
        )}
      </div>

      {/* Address Preview */}
      {initialAddress && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start">
            <svg className="w-5 h-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <div>
              <div className="font-medium text-green-800 mb-1">Adres seçildi</div>
              <div className="text-sm text-green-700">{initialAddress.text}</div>
              <div className="text-xs text-green-600 mt-1">
                Koordinatlar: {initialAddress.coordinates.lat.toFixed(6)}, {initialAddress.coordinates.lng.toFixed(6)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}