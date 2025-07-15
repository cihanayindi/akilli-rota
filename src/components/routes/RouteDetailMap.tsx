'use client';

import { useEffect, useRef, useState } from 'react';
import { RouteWithStops, Coordinates } from '@/lib/types';
import { useGoogleMaps } from '@/lib/hooks/useGoogleMaps';

interface RouteDetailMapProps {
  route: RouteWithStops;
}

export function RouteDetailMap({ route }: RouteDetailMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { isLoaded: mapsLoaded, loadError } = useGoogleMaps();

  // Initialize map
  useEffect(() => {
    if (!mapsLoaded || !mapRef.current) return;

    const ankara = { lat: 39.9334, lng: 32.8597 };
    
    const mapInstance = new google.maps.Map(mapRef.current, {
      zoom: 11,
      center: ankara,
      mapTypeControl: true,
      fullscreenControl: true,
      streetViewControl: false,
      zoomControl: true,
      styles: [
        {
          featureType: 'poi.business',
          stylers: [{ visibility: 'off' }]
        },
        {
          featureType: 'transit',
          elementType: 'labels.icon',
          stylers: [{ visibility: 'off' }]
        }
      ]
    });

    const renderer = new google.maps.DirectionsRenderer({
      draggable: false,
      suppressMarkers: true, // We'll create custom markers
      polylineOptions: {
        strokeColor: '#3B82F6',
        strokeWeight: 4,
        strokeOpacity: 0.8
      }
    });

    renderer.setMap(mapInstance);
    setMap(mapInstance);
    setDirectionsRenderer(renderer);
  }, [mapsLoaded]);

  // Display route and stops
  useEffect(() => {
    if (!map || !route.stops.length) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    setMarkers([]);

    // Prepare waypoints from route stops
    const waypoints: Coordinates[] = [];
    const newMarkers: google.maps.Marker[] = [];

    route.stops.forEach((stop, index) => {
      const address = stop.customer.address;
      let coordinates: Coordinates | null = null;

      // Extract coordinates from different address formats
      if (address && typeof address === 'object') {
        if ('coordinates' in address && address.coordinates) {
          coordinates = address.coordinates as Coordinates;
        }
      }

      if (!coordinates) {
        console.warn(`No coordinates found for stop ${index + 1}: ${stop.customer.companyName}`);
        return;
      }

      waypoints.push(coordinates);

      // Create marker for each stop
      const marker = new google.maps.Marker({
        position: coordinates,
        map: map,
        title: `${stop.stopOrder}. ${stop.customer.companyName}`,
        label: {
          text: stop.stopOrder.toString(),
          color: 'white',
          fontWeight: 'bold'
        },
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="12" fill="${
                stop.status === 'COMPLETED' ? '#10B981' : 
                stop.status === 'SKIPPED' ? '#6B7280' : '#3B82F6'
              }" stroke="white" stroke-width="2"/>
            </svg>
          `),
          scaledSize: new google.maps.Size(32, 32),
          anchor: new google.maps.Point(16, 16)
        }
      });

      // Add info window
      const addressText = typeof address === 'object' && 'text' in address ? address.text : 'Adres bilgisi yok';
      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div class="p-2">
            <div class="font-semibold text-gray-900">${stop.stopOrder}. ${stop.customer.companyName}</div>
            <div class="text-sm text-gray-600 mt-1">${addressText}</div>
            ${stop.customer.contactPerson ? `<div class="text-sm text-gray-500">${stop.customer.contactPerson}</div>` : ''}
            ${stop.customer.phone ? `<div class="text-sm text-gray-500">📞 ${stop.customer.phone}</div>` : ''}
            <div class="text-xs mt-2">
              <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                stop.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                stop.status === 'SKIPPED' ? 'bg-gray-100 text-gray-800' : 'bg-yellow-100 text-yellow-800'
              }">
                ${stop.status === 'COMPLETED' ? 'Tamamlandı' : 
                  stop.status === 'SKIPPED' ? 'Atlandı' : 'Bekliyor'}
              </span>
            </div>
            ${stop.paymentCollected && Number(stop.paymentCollected) > 0 ? 
              `<div class="text-sm text-green-600 font-medium mt-1">Tahsilat: ₺${(() => {
                const payment = typeof stop.paymentCollected === 'string' ? parseFloat(stop.paymentCollected) : Number(stop.paymentCollected);
                return isNaN(payment) ? '0.00' : payment.toFixed(2);
              })()}</div>` : ''
            }
          </div>
        `
      });

      marker.addListener('click', () => {
        infoWindow.open(map, marker);
      });

      newMarkers.push(marker);
    });

    setMarkers(newMarkers);

    // If we have route data and can optimize it, show the route
    if (waypoints.length > 1 && directionsRenderer) {
      displayOptimizedRoute(waypoints);
    } else if (waypoints.length === 1) {
      // Single stop - just center the map
      map.setCenter(waypoints[0]);
      map.setZoom(15);
    }

    // Fit map to show all markers if we have multiple
    if (newMarkers.length > 1) {
      const bounds = new google.maps.LatLngBounds();
      newMarkers.forEach(marker => {
        bounds.extend(marker.getPosition()!);
      });
      map.fitBounds(bounds);
    }

  }, [map, directionsRenderer, route.stops]);

  const displayOptimizedRoute = async (waypoints: Coordinates[]) => {
    if (!map || !directionsRenderer || waypoints.length < 2) return;

    try {
      const directionsService = new google.maps.DirectionsService();
      
      // Prepare waypoints for Directions API
      const origin = waypoints[0];
      const destination = waypoints[waypoints.length - 1];
      const waypointList = waypoints.slice(1, -1).map(wp => ({
        location: wp,
        stopover: true
      }));

      const request: google.maps.DirectionsRequest = {
        origin: origin,
        destination: destination,
        waypoints: waypointList,
        travelMode: google.maps.TravelMode.DRIVING,
        optimizeWaypoints: false, // Route is already optimized from creation
        avoidHighways: false,
        avoidTolls: false
      };

      const result = await directionsService.route(request);
      directionsRenderer.setDirections(result);
      setError(null);
    } catch (error) {
      console.error('Error displaying route:', error);
      setError('Rota haritada gösterilemedi');
    }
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

  if (!mapsLoaded) {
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
      <div 
        ref={mapRef} 
        className="w-full h-64 md:h-96 rounded-lg border border-gray-300"
      />
      
      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.732 15.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <span className="text-yellow-800 text-sm">{error}</span>
          </div>
        </div>
      )}

      {route.stops.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
          <div className="text-lg font-medium text-gray-600 mb-2">Rota Haritası</div>
          <div className="text-sm text-gray-500">
            Bu rotada henüz durak bulunmuyor
          </div>
        </div>
      )}

      {route.stops.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-blue-800 text-sm">
              Rota haritası gösteriliyor. Numaralar durak sırasını belirtir. 
              Yeşil: Tamamlanan, Mavi: Bekleyen, Gri: Atlanan duraklar.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}