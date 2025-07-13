'use client';

import { useState, useEffect, useRef } from 'react';
import { Coordinates } from '@/lib/types';
import { useGoogleMaps } from '@/lib/hooks/useGoogleMaps';

interface MapPickerProps {
  initialAddress?: {
    text: string;
    coordinates: Coordinates;
  } | null;
  onAddressChange: (address: {
    text: string;
    coordinates: Coordinates;
  } | null) => void;
}

export function MapPicker({ initialAddress, onAddressChange }: MapPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [marker, setMarker] = useState<google.maps.Marker | null>(null);
  const [selectedCoordinates, setSelectedCoordinates] = useState<Coordinates | null>(
    initialAddress?.coordinates || null
  );
  const [address, setAddress] = useState(initialAddress?.text || '');
  const [loading, setLoading] = useState(false);
  const { isLoaded: mapLoaded, loadError } = useGoogleMaps();

  // Initialize map
  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;

    const ankara = { lat: 39.9334, lng: 32.8597 };
    const initialCenter = selectedCoordinates || ankara;

    const mapInstance = new google.maps.Map(mapRef.current, {
      zoom: selectedCoordinates ? 16 : 11,
      center: initialCenter,
      mapTypeControl: true,
      fullscreenControl: true,
      streetViewControl: true,
      zoomControl: true,
    });

    setMap(mapInstance);

    // Add click listener to map
    mapInstance.addListener('click', (event: google.maps.MapMouseEvent) => {
      if (event.latLng) {
        const coordinates = {
          lat: event.latLng.lat(),
          lng: event.latLng.lng()
        };
        handleLocationSelect(coordinates);
      }
    });

    // Add initial marker if coordinates exist
    if (selectedCoordinates) {
      const markerInstance = new google.maps.Marker({
        position: selectedCoordinates,
        map: mapInstance,
        draggable: true,
        title: 'Seçili Konum'
      });

      // Add drag listener to marker
      markerInstance.addListener('dragend', (event: google.maps.MapMouseEvent) => {
        if (event.latLng) {
          const coordinates = {
            lat: event.latLng.lat(),
            lng: event.latLng.lng()
          };
          handleLocationSelect(coordinates);
        }
      });

      setMarker(markerInstance);
    }
  }, [mapLoaded]);

  const handleLocationSelect = async (coordinates: Coordinates) => {
    setSelectedCoordinates(coordinates);
    setLoading(true);

    try {
      // Update or create marker
      if (marker) {
        marker.setPosition(coordinates);
      } else if (map) {
        const newMarker = new google.maps.Marker({
          position: coordinates,
          map: map,
          draggable: true,
          title: 'Seçili Konum'
        });

        // Add drag listener to new marker
        newMarker.addListener('dragend', (event: google.maps.MapMouseEvent) => {
          if (event.latLng) {
            const newCoordinates = {
              lat: event.latLng.lat(),
              lng: event.latLng.lng()
            };
            handleLocationSelect(newCoordinates);
          }
        });

        setMarker(newMarker);
      }

      // Reverse geocode to get address
      const geocoder = new google.maps.Geocoder();
      const response = await new Promise<google.maps.GeocoderResult[]>((resolve, reject) => {
        geocoder.geocode(
          { location: coordinates },
          (results, status) => {
            if (status === google.maps.GeocoderStatus.OK && results) {
              resolve(results);
            } else {
              reject(new Error(`Geocoding failed: ${status}`));
            }
          }
        );
      });

      if (response.length > 0) {
        const addressText = response[0].formatted_address;
        setAddress(addressText);
        
        onAddressChange({
          text: addressText,
          coordinates
        });
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      // Still allow the coordinates to be used even if address lookup fails
      onAddressChange({
        text: `Koordinat: ${coordinates.lat.toFixed(6)}, ${coordinates.lng.toFixed(6)}`,
        coordinates
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Tarayıcınız konum özelliğini desteklemiyor.');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coordinates = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        
        if (map) {
          map.setCenter(coordinates);
          map.setZoom(16);
        }
        
        handleLocationSelect(coordinates);
      },
      (error) => {
        console.error('Geolocation error:', error);
        alert('Konum alınamadı. Lütfen konum iznini kontrol edin.');
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  if (loadError) {
    return (
      <div className="flex justify-center items-center h-64 bg-red-50 border border-red-200 rounded-lg">
        <div className="text-center">
          <svg className="w-8 h-8 text-red-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="text-red-800 font-medium">Harita yüklenemedi</div>
          <div className="text-red-600 text-sm mt-1">{loadError}</div>
        </div>
      </div>
    );
  }

  if (!mapLoaded) {
    return (
      <div className="flex justify-center items-center h-64 bg-gray-100 rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <div className="text-gray-600">Harita yükleniyor...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-sm font-medium text-gray-700">Haritada konum seçin</h3>
          <p className="text-xs text-gray-500">Haritaya tıklayın veya işaretçiyi sürükleyin</p>
        </div>
        <button
          type="button"
          onClick={handleCurrentLocation}
          disabled={loading}
          className="px-3 py-1 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white text-sm rounded-md font-medium transition-colors flex items-center"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Konumum
        </button>
      </div>

      <div 
        ref={mapRef} 
        className="w-full h-64 rounded-lg border border-gray-300"
      />

      {selectedCoordinates && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-start">
            <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <div>
              <div className="font-medium text-blue-800 mb-1">Seçili Konum</div>
              {loading ? (
                <div className="text-sm text-blue-600">Adres bilgisi alınıyor...</div>
              ) : (
                <div className="text-sm text-blue-700">{address}</div>
              )}
              <div className="text-xs text-blue-600 mt-1">
                {selectedCoordinates.lat.toFixed(6)}, {selectedCoordinates.lng.toFixed(6)}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="text-xs text-gray-500">
        <strong>İpucu:</strong> Haritaya tıklayarak konum seçin veya kırmızı işaretçiyi istediğiniz yere sürükleyin. 
        "Konumum" butonuyla mevcut konumunuza gidebilirsiniz.
      </div>
    </div>
  );
}