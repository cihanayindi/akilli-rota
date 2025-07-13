interface Coordinates {
  lat: number;
  lng: number;
}

interface Waypoint {
  id: string;
  name: string;
  coordinates: Coordinates;
}

interface OptimizedRoute {
  waypoints: Waypoint[];
  totalDistance: number; // in meters
  totalDuration: number; // in seconds
  legs: google.maps.DirectionsLeg[];
}

interface GeocodeResult {
  coordinates: Coordinates;
  formattedAddress: string;
}

class GoogleMapsService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.GOOGLE_MAPS_API_KEY || '';
    if (!this.apiKey) {
      console.warn('Google Maps API key not found in environment variables');
    }
  }

  async optimizeRoute(
    waypoints: Waypoint[],
    startLocation?: Coordinates | string
  ): Promise<OptimizedRoute> {
    if (!this.apiKey) {
      throw new Error('Google Maps API key not configured');
    }

    if (waypoints.length > 12) {
      throw new Error('Maximum 12 waypoints allowed for route optimization');
    }

    try {
      // Use Google Maps Directions API with waypoint optimization
      const directionsService = new google.maps.DirectionsService();
      
      const origin = startLocation || waypoints[0].coordinates;
      const destination = waypoints[waypoints.length - 1].coordinates;
      const waypts = waypoints.slice(0, -1).map(wp => ({
        location: new google.maps.LatLng(wp.coordinates.lat, wp.coordinates.lng),
        stopover: true
      }));

      const result = await new Promise<google.maps.DirectionsResult>((resolve, reject) => {
        directionsService.route(
          {
            origin: typeof origin === 'string' ? origin : new google.maps.LatLng(origin.lat, origin.lng),
            destination: new google.maps.LatLng(destination.lat, destination.lng),
            waypoints: waypts,
            optimizeWaypoints: true,
            travelMode: google.maps.TravelMode.DRIVING,
            unitSystem: google.maps.UnitSystem.METRIC,
            avoidHighways: false,
            avoidTolls: false
          },
          (response, status) => {
            if (status === google.maps.DirectionsStatus.OK && response) {
              resolve(response);
            } else {
              reject(new Error(`Directions request failed: ${status}`));
            }
          }
        );
      });

      // Calculate totals
      let totalDistance = 0;
      let totalDuration = 0;

      result.routes[0].legs.forEach(leg => {
        totalDistance += leg.distance?.value || 0;
        totalDuration += leg.duration?.value || 0;
      });

      // Reorder waypoints based on optimization
      const optimizedOrder = result.routes[0].waypoint_order || [];
      const optimizedWaypoints = optimizedOrder.map(index => waypoints[index]);

      return {
        waypoints: optimizedWaypoints,
        totalDistance,
        totalDuration,
        legs: result.routes[0].legs
      };
    } catch (error) {
      console.error('Error optimizing route:', error);
      throw new Error('Failed to optimize route');
    }
  }

  async geocodeAddress(address: string): Promise<GeocodeResult> {
    if (!this.apiKey) {
      throw new Error('Google Maps API key not configured');
    }

    try {
      const geocoder = new google.maps.Geocoder();
      
      const result = await new Promise<google.maps.GeocoderResult[]>((resolve, reject) => {
        geocoder.geocode({ address }, (results, status) => {
          if (status === google.maps.GeocoderStatus.OK && results) {
            resolve(results);
          } else {
            reject(new Error(`Geocoding failed: ${status}`));
          }
        });
      });

      if (result.length === 0) {
        throw new Error('No results found for the given address');
      }

      const location = result[0].geometry.location;
      return {
        coordinates: {
          lat: location.lat(),
          lng: location.lng()
        },
        formattedAddress: result[0].formatted_address
      };
    } catch (error) {
      console.error('Error geocoding address:', error);
      throw new Error('Failed to geocode address');
    }
  }

  async reverseGeocode(coordinates: Coordinates): Promise<string> {
    if (!this.apiKey) {
      throw new Error('Google Maps API key not configured');
    }

    try {
      const geocoder = new google.maps.Geocoder();
      const latLng = new google.maps.LatLng(coordinates.lat, coordinates.lng);
      
      const result = await new Promise<google.maps.GeocoderResult[]>((resolve, reject) => {
        geocoder.geocode({ location: latLng }, (results, status) => {
          if (status === google.maps.GeocoderStatus.OK && results) {
            resolve(results);
          } else {
            reject(new Error(`Reverse geocoding failed: ${status}`));
          }
        });
      });

      if (result.length === 0) {
        throw new Error('No address found for the given coordinates');
      }

      return result[0].formatted_address;
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      throw new Error('Failed to reverse geocode coordinates');
    }
  }

  parseMapLink(mapLink: string): Coordinates | null {
    try {
      // Parse various Google Maps URL formats
      const patterns = [
        // https://www.google.com/maps/@39.925533,32.854067,17z
        /@(-?\d+\.\d+),(-?\d+\.\d+)/,
        // https://maps.google.com/?q=39.925533,32.854067
        /q=(-?\d+\.\d+),(-?\d+\.\d+)/,
        // https://www.google.com/maps/place/@39.925533,32.854067,17z
        /place\/@(-?\d+\.\d+),(-?\d+\.\d+)/,
      ];

      for (const pattern of patterns) {
        const match = mapLink.match(pattern);
        if (match) {
          return {
            lat: parseFloat(match[1]),
            lng: parseFloat(match[2])
          };
        }
      }

      return null;
    } catch (error) {
      console.error('Error parsing map link:', error);
      return null;
    }
  }

  generateNavigationUrl(destination: Coordinates): string {
    return `https://www.google.com/maps/dir/?api=1&destination=${destination.lat},${destination.lng}`;
  }
}

export const googleMapsService = new GoogleMapsService();