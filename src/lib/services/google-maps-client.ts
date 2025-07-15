'use client';

import { Coordinates } from '@/lib/types';

// Client-side Google Maps utilities that work with the loaded Google Maps API
export class GoogleMapsClient {
  
  static async reverseGeocode(coordinates: Coordinates): Promise<string> {
    if (!window.google || !window.google.maps) {
      throw new Error('Google Maps API not loaded');
    }

    const geocoder = new google.maps.Geocoder();
    const latLng = new google.maps.LatLng(coordinates.lat, coordinates.lng);
    
    return new Promise((resolve, reject) => {
      geocoder.geocode({ location: latLng }, (results, status) => {
        if (status === google.maps.GeocoderStatus.OK && results && results.length > 0) {
          resolve(results[0].formatted_address);
        } else {
          reject(new Error(`Reverse geocoding failed: ${status}`));
        }
      });
    });
  }

  static async geocodeAddress(address: string): Promise<{ coordinates: Coordinates; formattedAddress: string }> {
    if (!window.google || !window.google.maps) {
      throw new Error('Google Maps API not loaded');
    }

    const geocoder = new google.maps.Geocoder();
    
    return new Promise((resolve, reject) => {
      geocoder.geocode({ 
        address,
        componentRestrictions: { country: 'TR' } // Restrict to Turkey
      }, (results, status) => {
        if (status === google.maps.GeocoderStatus.OK && results && results.length > 0) {
          const location = results[0].geometry.location;
          resolve({
            coordinates: {
              lat: location.lat(),
              lng: location.lng()
            },
            formattedAddress: results[0].formatted_address
          });
        } else {
          reject(new Error(`Geocoding failed: ${status}`));
        }
      });
    });
  }

  static async getPlacePredictions(input: string): Promise<google.maps.places.AutocompletePrediction[]> {
    if (!window.google || !window.google.maps || !window.google.maps.places) {
      throw new Error('Google Maps Places API not loaded');
    }

    const service = new google.maps.places.AutocompleteService();
    
    return new Promise((resolve, reject) => {
      service.getPlacePredictions({
        input,
        componentRestrictions: { country: 'tr' },
        types: ['address'],
        language: 'tr'
      }, (predictions, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
          resolve(predictions);
        } else if (status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
          resolve([]);
        } else {
          reject(new Error(`Places API failed: ${status}`));
        }
      });
    });
  }

  static async getPlaceDetails(placeId: string): Promise<google.maps.places.PlaceResult> {
    if (!window.google || !window.google.maps || !window.google.maps.places) {
      throw new Error('Google Maps Places API not loaded');
    }

    const service = new google.maps.places.PlacesService(document.createElement('div'));
    
    return new Promise((resolve, reject) => {
      service.getDetails({
        placeId,
        fields: ['formatted_address', 'geometry', 'address_components', 'name']
      }, (place, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && place) {
          resolve(place);
        } else {
          reject(new Error(`Place details failed: ${status}`));
        }
      });
    });
  }

  static formatTurkishAddress(place: google.maps.places.PlaceResult): string {
    if (!place.address_components) return place.formatted_address || '';

    const components = place.address_components;
    let streetNumber = '';
    let streetName = '';
    let neighborhood = '';
    let district = '';
    let city = '';
    let postalCode = '';

    // Parse address components
    for (const component of components) {
      const types = component.types;
      
      if (types.includes('street_number')) {
        streetNumber = component.long_name;
      } else if (types.includes('route')) {
        streetName = component.long_name;
      } else if (types.includes('sublocality_level_1') || types.includes('sublocality')) {
        neighborhood = component.long_name;
      } else if (types.includes('sublocality_level_2') || types.includes('administrative_area_level_2')) {
        district = component.long_name;
      } else if (types.includes('administrative_area_level_1')) {
        city = component.long_name;
      } else if (types.includes('postal_code')) {
        postalCode = component.long_name;
      }
    }

    // Format Turkish address style
    let formattedAddress = '';
    
    if (streetName) {
      formattedAddress += streetName;
      if (streetNumber) {
        formattedAddress += ` No: ${streetNumber}`;
      }
    }
    
    if (neighborhood && neighborhood !== district) {
      formattedAddress += formattedAddress ? `, ${neighborhood}` : neighborhood;
    }
    
    if (district) {
      formattedAddress += formattedAddress ? ` - ${district}` : district;
    }
    
    if (city) {
      formattedAddress += formattedAddress ? ` / ${city}` : city;
    }
    
    if (postalCode) {
      formattedAddress += ` ${postalCode}`;
    }

    return formattedAddress || place.formatted_address || '';
  }

  static async reverseGeocodeDetailed(coordinates: Coordinates): Promise<{
    formattedAddress: string;
    district: string;
    neighborhood: string;
    city: string;
  }> {
    if (!window.google || !window.google.maps) {
      throw new Error('Google Maps API not loaded');
    }

    const geocoder = new google.maps.Geocoder();
    const latLng = new google.maps.LatLng(coordinates.lat, coordinates.lng);
    
    return new Promise((resolve, reject) => {
      geocoder.geocode({ location: latLng }, (results, status) => {
        if (status === google.maps.GeocoderStatus.OK && results && results.length > 0) {
          const result = results[0];
          const components = result.address_components || [];
          
          let district = '';
          let neighborhood = '';
          let city = '';
          
          for (const component of components) {
            const types = component.types;
            
            if (types.includes('sublocality_level_1') || types.includes('sublocality')) {
              neighborhood = component.long_name;
            } else if (types.includes('sublocality_level_2') || types.includes('administrative_area_level_2')) {
              district = component.long_name;
            } else if (types.includes('administrative_area_level_1')) {
              city = component.long_name;
            }
          }

          const formattedAddress = this.formatTurkishAddress({
            formatted_address: result.formatted_address,
            address_components: components
          } as google.maps.places.PlaceResult);

          resolve({
            formattedAddress,
            district,
            neighborhood,
            city
          });
        } else {
          reject(new Error(`Reverse geocoding failed: ${status}`));
        }
      });
    });
  }


  static generateNavigationUrl(destination: Coordinates): string {
    return `https://www.google.com/maps/dir/?api=1&destination=${destination.lat},${destination.lng}`;
  }
}