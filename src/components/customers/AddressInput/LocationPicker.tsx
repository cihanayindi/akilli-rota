'use client';

import { useState } from 'react';
import { Coordinates } from '@/lib/types';
import { getCurrentLocation } from '@/lib/utils';
import { useGoogleMaps } from '@/lib/hooks/useGoogleMaps';
import { GoogleMapsClient } from '@/lib/services/google-maps-client';

interface LocationPickerProps {
  initialAddress?: {
    text: string;
    coordinates: Coordinates;
  } | null;
  onAddressChange: (address: {
    text: string;
    coordinates: Coordinates;
  } | null) => void;
}

export function LocationPicker({ initialAddress, onAddressChange }: LocationPickerProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentAddress, setCurrentAddress] = useState(initialAddress);
  const { isLoaded: mapsLoaded } = useGoogleMaps();

  const reverseGeocode = async (coordinates: Coordinates): Promise<string> => {
    if (!mapsLoaded) {
      return `Koordinat: ${coordinates.lat.toFixed(6)}, ${coordinates.lng.toFixed(6)}`;
    }

    try {
      return await GoogleMapsClient.reverseGeocode(coordinates);
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      return `Koordinat: ${coordinates.lat.toFixed(6)}, ${coordinates.lng.toFixed(6)}`;
    }
  };

  const handleGetCurrentLocation = async () => {
    setLoading(true);
    setError(null);

    try {
      const position = await getCurrentLocation();
      const coordinates = {
        lat: position.coords.latitude,
        lng: position.coords.longitude
      };

      // Get address from coordinates
      const addressText = await reverseGeocode(coordinates);
      
      const address = {
        text: addressText,
        coordinates
      };

      setCurrentAddress(address);
      onAddressChange(address);

    } catch (error: any) {
      console.error('Geolocation error:', error);
      
      let errorMessage = 'Konum alınamadı.';
      
      if (error.code === error.PERMISSION_DENIED) {
        errorMessage = 'Konum izni reddedildi. Lütfen tarayıcı ayarlarından konum iznini etkinleştirin.';
      } else if (error.code === error.POSITION_UNAVAILABLE) {
        errorMessage = 'Konum bilgisi mevcut değil. GPS veya internet bağlantınızı kontrol edin.';
      } else if (error.code === error.TIMEOUT) {
        errorMessage = 'Konum alma işlemi zaman aşımına uğradı. Tekrar deneyin.';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    handleGetCurrentLocation();
  };

  const handleClear = () => {
    setCurrentAddress(null);
    onAddressChange(null);
    setError(null);
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <div className="mb-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-3">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Mevcut Konumunuzu Kullanın</h3>
          <p className="text-sm text-gray-600">
            Bulunduğunuz yeri otomatik olarak tespit edip adres olarak kaydedin
          </p>
        </div>

        {!currentAddress && !error && (
          <button
            type="button"
            onClick={handleGetCurrentLocation}
            disabled={loading}
            className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-md font-medium transition-colors"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Konum Alınıyor...
              </>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Konumumu Al
              </>
            )}
          </button>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium text-red-800">Konum Alınamadı</span>
            </div>
            <p className="text-sm text-red-700 mb-4">{error}</p>
            <div className="flex justify-center space-x-3">
              <button
                type="button"
                onClick={handleRetry}
                disabled={loading}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white text-sm rounded-md font-medium transition-colors"
              >
                Tekrar Dene
              </button>
            </div>
          </div>
        )}

        {currentAddress && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="font-medium text-green-800">Konum Başarıyla Alındı</span>
            </div>
            <div className="text-sm text-green-700 mb-2">{currentAddress.text}</div>
            <div className="text-xs text-green-600 mb-4">
              Koordinatlar: {currentAddress.coordinates.lat.toFixed(6)}, {currentAddress.coordinates.lng.toFixed(6)}
            </div>
            <div className="flex justify-center space-x-3">
              <button
                type="button"
                onClick={handleGetCurrentLocation}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm rounded-md font-medium transition-colors"
              >
                Yeniden Al
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white text-sm rounded-md font-medium transition-colors"
              >
                Temizle
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="text-sm text-yellow-800">
            <div className="font-medium mb-1">Konum İzni Gerekli</div>
            <div>
              Tarayıcınız konum izni isteyecektir. Bu özelliğin çalışması için izin vermeniz gerekiyor.
              Konum bilginiz sadece adres tespiti için kullanılır ve saklanmaz.
            </div>
          </div>
        </div>
      </div>

      <div className="text-xs text-gray-500">
        <strong>İpucu:</strong> Bu özellik GPS, WiFi ve hücresel ağ bilgilerini kullanarak 
        konumunuzu tespit eder. Açık havada daha doğru sonuçlar alabilirsiniz.
      </div>
    </div>
  );
}