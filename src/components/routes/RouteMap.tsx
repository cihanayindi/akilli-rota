'use client';

import { useEffect, useRef, useState } from 'react';
import { CustomerListItem, Coordinates } from '@/lib/types';
import { OptimizedRouteResult } from '@/lib/services/route-optimization';
import { useGoogleMaps } from '@/lib/hooks/useGoogleMaps';

interface RouteMapProps {
  optimizedRoute: OptimizedRouteResult | null;
  selectedCustomers: CustomerListItem[];
  startingPoint: string;
  customers: CustomerListItem[];
}

export function RouteMap({ optimizedRoute, selectedCustomers, startingPoint, customers }: RouteMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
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

  // Display optimized route
  useEffect(() => {
    if (!map || !directionsRenderer || !optimizedRoute) return;

    // Display the route
    directionsRenderer.setDirections(optimizedRoute.directionsResult);

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));

    // Create custom markers for waypoints
    const newMarkers: google.maps.Marker[] = [];

    optimizedRoute.waypoints.forEach((waypoint, index) => {
      const marker = new google.maps.Marker({
        position: waypoint.coordinates,
        map: map,
        title: waypoint.name,
        label: {
          text: (index + 1).toString(),
          color: 'white',
          fontWeight: 'bold'
        },
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="12" fill="#3B82F6" stroke="white" stroke-width="2"/>
            </svg>
          `),
          scaledSize: new google.maps.Size(32, 32),
          anchor: new google.maps.Point(16, 16)
        }
      });

      // Add info window
      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div class="p-2">
            <div class="font-semibold text-gray-900">${index + 1}. ${waypoint.name}</div>
            <div class="text-sm text-gray-600 mt-1">${waypoint.address}</div>
          </div>
        `
      });

      marker.addListener('click', () => {
        // Close all other info windows
        newMarkers.forEach((m, i) => {
          if (i !== index) {
            // Close other info windows if they exist
          }
        });
        infoWindow.open(map, marker);
      });

      newMarkers.push(marker);
    });

    setMarkers(newMarkers);

    // Fit map to show all markers
    if (newMarkers.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      newMarkers.forEach(marker => {
        bounds.extend(marker.getPosition()!);
      });
      map.fitBounds(bounds);
      
      // Adjust zoom if there's only one marker
      if (newMarkers.length === 1) {
        map.setZoom(15);
      }
    }

  }, [map, directionsRenderer, optimizedRoute]);

  // Show selected customers without route
  useEffect(() => {
    if (!map || optimizedRoute || selectedCustomers.length === 0) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));

    // Show selected customers as markers
    const newMarkers: google.maps.Marker[] = [];

    selectedCustomers.forEach((customer, index) => {
      const address = customer.address as { text: string; coordinates: Coordinates };
      
      const marker = new google.maps.Marker({
        position: address.coordinates,
        map: map,
        title: customer.companyName,
        label: {
          text: (index + 1).toString(),
          color: 'white',
          fontWeight: 'bold'
        },
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="12" fill="#6B7280" stroke="white" stroke-width="2"/>
            </svg>
          `),
          scaledSize: new google.maps.Size(32, 32),
          anchor: new google.maps.Point(16, 16)
        }
      });

      // Add info window
      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div class="p-2">
            <div class="font-semibold text-gray-900">${index + 1}. ${customer.companyName}</div>
            <div class="text-sm text-gray-600 mt-1">${address.text}</div>
            ${customer.contactPerson ? `<div class="text-sm text-gray-500">${customer.contactPerson}</div>` : ''}
            ${customer.phone ? `<div class="text-sm text-gray-500">📞 ${customer.phone}</div>` : ''}
          </div>
        `
      });

      marker.addListener('click', () => {
        infoWindow.open(map, marker);
      });

      newMarkers.push(marker);
    });

    setMarkers(newMarkers);

    // Fit map to show all markers
    if (newMarkers.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      newMarkers.forEach(marker => {
        bounds.extend(marker.getPosition()!);
      });
      map.fitBounds(bounds);
      
      // Adjust zoom if there's only one marker
      if (newMarkers.length === 1) {
        map.setZoom(15);
      }
    }

  }, [map, selectedCustomers, optimizedRoute]);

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
      
      {selectedCustomers.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
          <div className="text-lg font-medium text-gray-600 mb-2">Rota Haritası</div>
          <div className="text-sm text-gray-500">
            Müşteri seçin ve rotayı optimize edin
          </div>
        </div>
      )}

      {selectedCustomers.length > 0 && !optimizedRoute && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-yellow-800 text-sm">
              Seçili müşteriler gösteriliyor. En verimli rotayı görmek için "Rotayı Optimize Et" butonuna tıklayın.
            </span>
          </div>
        </div>
      )}

      {optimizedRoute && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="text-green-800 text-sm">
              Optimize edilmiş rota gösteriliyor. Numaralar ziyaret sırasını belirtir.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}