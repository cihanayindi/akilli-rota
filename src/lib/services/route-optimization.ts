'use client';

import { Coordinates } from '@/lib/types';

export interface RouteWaypoint {
  id: string;
  name: string;
  coordinates: Coordinates;
  address: string;
}

export interface OptimizedRouteResult {
  waypoints: RouteWaypoint[];
  totalDistance: number; // in meters
  totalDuration: number; // in seconds  
  legs: google.maps.DirectionsLeg[];
  optimizedOrder: number[];
  directionsResult: google.maps.DirectionsResult;
}

export class RouteOptimizationService {
  
  static async optimizeRoute(
    waypoints: RouteWaypoint[],
    startLocation?: Coordinates | 'current'
  ): Promise<OptimizedRouteResult> {
    if (!window.google || !window.google.maps) {
      throw new Error('Google Maps API not loaded');
    }

    if (waypoints.length === 0) {
      throw new Error('At least one waypoint is required');
    }

    if (waypoints.length > 12) {
      throw new Error('Maximum 12 waypoints allowed per route');
    }

    const directionsService = new google.maps.DirectionsService();

    try {
      // Determine origin
      let origin: google.maps.LatLng | string;
      
      if (startLocation === 'current') {
        // Get current location
        const position = await this.getCurrentLocation();
        origin = new google.maps.LatLng(position.coords.latitude, position.coords.longitude);
      } else if (startLocation) {
        origin = new google.maps.LatLng(startLocation.lat, startLocation.lng);
      } else {
        // Default to first waypoint
        origin = new google.maps.LatLng(waypoints[0].coordinates.lat, waypoints[0].coordinates.lng);
      }

      // Prepare waypoints for Google Maps
      let destination: google.maps.LatLng;
      let waypointsForApi: google.maps.DirectionsWaypoint[] = [];

      if (waypoints.length === 1) {
        // Single destination
        destination = new google.maps.LatLng(waypoints[0].coordinates.lat, waypoints[0].coordinates.lng);
      } else {
        // Multiple waypoints - last one is destination, others are waypoints
        destination = new google.maps.LatLng(
          waypoints[waypoints.length - 1].coordinates.lat, 
          waypoints[waypoints.length - 1].coordinates.lng
        );
        
        // All except the last become waypoints
        waypointsForApi = waypoints.slice(0, -1).map(wp => ({
          location: new google.maps.LatLng(wp.coordinates.lat, wp.coordinates.lng),
          stopover: true
        }));
      }

      // Request route optimization
      const result = await new Promise<google.maps.DirectionsResult>((resolve, reject) => {
        directionsService.route(
          {
            origin,
            destination,
            waypoints: waypointsForApi,
            optimizeWaypoints: waypointsForApi.length > 0, // Only optimize if we have waypoints
            travelMode: google.maps.TravelMode.DRIVING,
            unitSystem: google.maps.UnitSystem.METRIC,
            avoidHighways: false,
            avoidTolls: false,
            region: 'TR' // Turkey region for better local routing
          },
          (response, status) => {
            if (status === google.maps.DirectionsStatus.OK && response) {
              resolve(response);
            } else {
              reject(new Error(`Route optimization failed: ${status}`));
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

      // Get optimized order
      const optimizedOrder = result.routes[0].waypoint_order || [];
      
      // Reorder waypoints based on optimization
      let optimizedWaypoints: RouteWaypoint[];
      
      if (waypoints.length === 1) {
        optimizedWaypoints = waypoints;
      } else {
        // Reorder waypoints according to Google's optimization
        optimizedWaypoints = optimizedOrder.map(index => waypoints[index]);
        // Add the destination at the end
        optimizedWaypoints.push(waypoints[waypoints.length - 1]);
      }

      return {
        waypoints: optimizedWaypoints,
        totalDistance,
        totalDuration,
        legs: result.routes[0].legs,
        optimizedOrder,
        directionsResult: result
      };

    } catch (error) {
      console.error('Route optimization error:', error);
      throw new Error('Failed to optimize route. Please check your internet connection and try again.');
    }
  }

  static async getCurrentLocation(): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        position => resolve(position),
        error => reject(error),
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    });
  }

  static formatDistance(meters: number): string {
    if (meters < 1000) {
      return `${Math.round(meters)} m`;
    }
    return `${(meters / 1000).toFixed(1)} km`;
  }

  static formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}s ${minutes}dk`;
    }
    return `${minutes}dk`;
  }

  static generateRouteName(waypoints: RouteWaypoint[]): string {
    const today = new Date();
    const dateStr = today.toLocaleDateString('tr-TR');
    
    if (waypoints.length === 1) {
      return `${waypoints[0].name} - ${dateStr}`;
    } else if (waypoints.length <= 3) {
      const names = waypoints.map(wp => wp.name).join(', ');
      return `${names} - ${dateStr}`;
    } else {
      return `${waypoints[0].name} ve ${waypoints.length - 1} durak daha - ${dateStr}`;
    }
  }
}