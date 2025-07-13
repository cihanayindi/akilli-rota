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
      geocoder.geocode({ address }, (results, status) => {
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


  static generateNavigationUrl(destination: Coordinates): string {
    return `https://www.google.com/maps/dir/?api=1&destination=${destination.lat},${destination.lng}`;
  }
}