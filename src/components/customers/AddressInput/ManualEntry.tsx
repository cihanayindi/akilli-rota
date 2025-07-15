'use client';

import { useState, useEffect } from 'react';
import { Coordinates } from '@/lib/types';
import { debounce } from '@/lib/utils';
import { useGoogleMaps } from '@/lib/hooks/useGoogleMaps';
import { GoogleMapsClient } from '@/lib/services/google-maps-client';

interface AddressSuggestion {
  text: string;
  placeId: string;
  district?: string;
  neighborhood?: string;
}

interface ManualEntryProps {
  initialAddress?: {
    text: string;
    coordinates: Coordinates;
  } | null;
  onAddressChange: (address: {
    text: string;
    coordinates: Coordinates;
  } | null) => void;
}

export function ManualEntry({ initialAddress, onAddressChange }: ManualEntryProps) {
  const [address, setAddress] = useState(initialAddress?.text || '');
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { isLoaded: mapsLoaded } = useGoogleMaps();

  // Geocoding function using Google Maps API
  const geocodeAddress = async (addressText: string): Promise<Coordinates | null> => {
    if (!mapsLoaded) {
      console.warn('Google Maps not loaded yet');
      return null;
    }

    try {
      const result = await GoogleMapsClient.geocodeAddress(addressText);
      return result.coordinates;
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  };

  // Get address suggestions using Google Places Autocomplete API
  const getAddressSuggestions = async (input: string): Promise<AddressSuggestion[]> => {
    if (input.length < 3 || !mapsLoaded) return [];
    
    try {
      const predictions = await GoogleMapsClient.getPlacePredictions(input);
      
      // Process predictions to extract Turkish address components
      const suggestions: AddressSuggestion[] = [];
      
      for (const prediction of predictions.slice(0, 5)) {
        try {
          // Get detailed place information
          const placeDetails = await GoogleMapsClient.getPlaceDetails(prediction.place_id);
          
          // Format the address in Turkish style
          const formattedAddress = GoogleMapsClient.formatTurkishAddress(placeDetails);
          
          // Extract district and neighborhood info
          const components = placeDetails.address_components || [];
          let district = '';
          let neighborhood = '';
          
          for (const component of components) {
            const types = component.types;
            
            if (types.includes('sublocality_level_1') || types.includes('sublocality')) {
              neighborhood = component.long_name;
            } else if (types.includes('sublocality_level_2') || types.includes('administrative_area_level_2')) {
              district = component.long_name;
            }
          }
          
          suggestions.push({
            text: formattedAddress,
            placeId: prediction.place_id,
            district,
            neighborhood
          });
        } catch (detailError) {
          // Fallback to prediction description if details fail
          suggestions.push({
            text: prediction.description,
            placeId: prediction.place_id
          });
        }
      }
      
      return suggestions;
    } catch (error) {
      console.error('Error getting address suggestions:', error);
      return [];
    }
  };

  const debouncedGetSuggestions = debounce(async (input: string) => {
    if (input.length >= 3) {
      setLoading(true);
      try {
        const suggestions = await getAddressSuggestions(input);
        setSuggestions(suggestions);
        setShowSuggestions(true);
      } catch (error) {
        console.error('Error getting suggestions:', error);
      } finally {
        setLoading(false);
      }
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, 300);

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAddress(value);
    debouncedGetSuggestions(value);
  };

  const handleSuggestionClick = async (suggestion: AddressSuggestion) => {
    setAddress(suggestion.text);
    setSuggestions([]);
    setShowSuggestions(false);
    setLoading(true);
    
    try {
      // Get place details and coordinates
      const placeDetails = await GoogleMapsClient.getPlaceDetails(suggestion.placeId);
      
      if (placeDetails.geometry?.location) {
        const coordinates = {
          lat: placeDetails.geometry.location.lat(),
          lng: placeDetails.geometry.location.lng()
        };

        // Verify district information with reverse geocoding
        try {
          const reverseGeocodedInfo = await GoogleMapsClient.reverseGeocodeDetailed(coordinates);
          
          // Use the verified district information or fallback to suggestion
          const finalAddress = reverseGeocodedInfo.formattedAddress || suggestion.text;
          
          onAddressChange({
            text: finalAddress,
            coordinates
          });
        } catch (reverseError) {
          // Fallback to original address if reverse geocoding fails
          onAddressChange({
            text: suggestion.text,
            coordinates
          });
        }
      }
    } catch (error) {
      console.error('Error getting place details:', error);
      // Fallback to geocoding the address text
      const coordinates = await geocodeAddress(suggestion.text);
      if (coordinates) {
        onAddressChange({
          text: suggestion.text,
          coordinates
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!address.trim()) return;
    
    setLoading(true);
    try {
      const coordinates = await geocodeAddress(address);
      if (coordinates) {
        onAddressChange({
          text: address,
          coordinates
        });
      } else {
        alert('Adres bulunamadı. Lütfen daha detaylı bir adres girin.');
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      alert('Adres doğrulanırken hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !showSuggestions) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Adres
        </label>
        <div className="relative">
          <input
            type="text"
            value={address}
            onChange={handleAddressChange}
            onKeyPress={handleKeyPress}
            onFocus={() => address.length >= 3 && setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Örn: Atatürk Bulvarı No: 123, Çankaya, Ankara"
          />
          
          {loading && (
            <div className="absolute right-3 top-2.5">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
            </div>
          )}

          {/* Suggestions Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none border-b border-gray-100 last:border-b-0"
                >
                  <div className="flex items-start">
                    <svg className="w-4 h-4 text-gray-400 mr-3 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {suggestion.text}
                      </div>
                      {(suggestion.district || suggestion.neighborhood) && (
                        <div className="text-xs text-gray-500 mt-1">
                          {suggestion.neighborhood && suggestion.district !== suggestion.neighborhood && (
                            <span>{suggestion.neighborhood} • </span>
                          )}
                          {suggestion.district && (
                            <span>{suggestion.district}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!address.trim() || loading}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-md font-medium transition-colors"
        >
          {loading ? 'Doğrulanıyor...' : 'Adresi Doğrula'}
        </button>
      </div>

      <div className="text-xs text-gray-500">
        <strong>İpucu:</strong> Adres yazarken Google Maps&apos;ten otomatik öneriler göreceksiniz. 
        Sistem doğru ilçe bilgilerini doğrulamak için reverse geocoding kullanır.
      </div>
    </div>
  );
}