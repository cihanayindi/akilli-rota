'use client';

import { useState, useEffect } from 'react';
import { CustomerListItem, Coordinates } from '@/lib/types';
import { RouteWaypoint, RouteOptimizationService, OptimizedRouteResult } from '@/lib/services/route-optimization';
import { useGoogleMaps } from '@/lib/hooks/useGoogleMaps';
import { CustomerSelector } from './CustomerSelector';
import { StartingPointSelector } from './StartingPointSelector';
import { RouteMap } from './RouteMap';
import { RouteSummary } from './RouteSummary';

interface RouteBuilderProps {
  customers: CustomerListItem[];
  preselectedCustomerId?: string | null;
  onRouteCreated: (routeId: string) => void;
}

export function RouteBuilder({ customers, preselectedCustomerId, onRouteCreated }: RouteBuilderProps) {
  const [selectedCustomers, setSelectedCustomers] = useState<CustomerListItem[]>([]);
  const [startingPoint, setStartingPoint] = useState<'current' | string>('current');
  const [optimizedRoute, setOptimizedRoute] = useState<OptimizedRouteResult | null>(null);
  const [optimizing, setOptimizing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { isLoaded: mapsLoaded } = useGoogleMaps();

  // Preselect customer if specified in URL
  useEffect(() => {
    if (preselectedCustomerId && customers.length > 0) {
      const customer = customers.find(c => c.id === preselectedCustomerId);
      if (customer) {
        setSelectedCustomers([customer]);
      }
    }
  }, [preselectedCustomerId, customers]);

  const handleCustomerSelection = (customerId: string, selected: boolean) => {
    if (selected) {
      if (selectedCustomers.length >= 12) {
        alert('Maksimum 12 durak ekleyebilirsiniz');
        return;
      }
      const customer = customers.find(c => c.id === customerId);
      if (customer) {
        setSelectedCustomers([...selectedCustomers, customer]);
      }
    } else {
      setSelectedCustomers(selectedCustomers.filter(c => c.id !== customerId));
    }
    
    // Clear previous optimization when selection changes
    setOptimizedRoute(null);
    setError(null);
  };

  const handleOptimizeRoute = async () => {
    if (selectedCustomers.length === 0) {
      setError('Lütfen en az bir müşteri seçin');
      return;
    }

    if (!mapsLoaded) {
      setError('Google Maps henüz yüklenmedi. Lütfen bekleyin.');
      return;
    }

    setOptimizing(true);
    setError(null);

    try {
      // Convert customers to waypoints
      const waypoints: RouteWaypoint[] = selectedCustomers.map(customer => {
        const address = customer.address as { text: string; coordinates: Coordinates };
        return {
          id: customer.id,
          name: customer.companyName,
          coordinates: address.coordinates,
          address: address.text
        };
      });

      // Determine starting point
      let startLocation: Coordinates | 'current' | undefined;
      if (startingPoint === 'current') {
        startLocation = 'current';
      } else if (startingPoint !== 'current') {
        const startCustomer = customers.find(c => c.id === startingPoint);
        if (startCustomer) {
          const startAddress = startCustomer.address as { text: string; coordinates: Coordinates };
          startLocation = startAddress.coordinates;
        }
      }

      const result = await RouteOptimizationService.optimizeRoute(waypoints, startLocation);
      setOptimizedRoute(result);
    } catch (error) {
      console.error('Route optimization error:', error);
      setError(error instanceof Error ? error.message : 'Rota optimizasyonu başarısız oldu');
    } finally {
      setOptimizing(false);
    }
  };

  const handleSaveRoute = async () => {
    if (!optimizedRoute) {
      setError('Önce rotayı optimize edin');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const routeName = RouteOptimizationService.generateRouteName(optimizedRoute.waypoints);
      
      // Prepare start location data according to schema
      let startLocationData: any = undefined;
      if (startingPoint === 'current') {
        startLocationData = 'current';
      } else {
        // If starting from a customer, use the customer ID
        startLocationData = startingPoint;
      }
      
      // Validate customer IDs exist
      const validCustomerIds = optimizedRoute.waypoints
        .map(wp => wp.id)
        .filter(id => customers.some(c => c.id === id));
      
      if (validCustomerIds.length === 0) {
        throw new Error('Geçerli müşteri bulunamadı');
      }

      const routeData = {
        name: routeName,
        customerIds: validCustomerIds,
        startLocation: startLocationData
      };

      console.log('Sending route data:', routeData); // Debug logging

      const response = await fetch('/api/routes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(routeData),
      });

      const data = await response.json();

      if (response.ok) {
        // Update the route with optimization data
        const distanceInKm = optimizedRoute.totalDistance / 1000;
        const durationInMinutes = Math.round(optimizedRoute.totalDuration / 60);
        
        const updateResponse = await fetch(`/api/routes/${data.route.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            totalDistance: Math.round(distanceInKm * 100) / 100, // Round to 2 decimal places
            totalDuration: durationInMinutes, // Must be positive integer
            status: 'DRAFT'
          }),
        });

        if (updateResponse.ok) {
          onRouteCreated(data.route.id);
        } else {
          const updateData = await updateResponse.json();
          console.error('Update route error:', updateData);
          throw new Error(updateData.error || 'Rota güncellenemedi');
        }
      } else {
        console.error('Create route error:', data);
        if (data.details) {
          console.error('Validation details:', data.details);
          const validationErrors = data.details.map((err: any) => err.message).join(', ');
          throw new Error(`Doğrulama hatası: ${validationErrors}`);
        }
        throw new Error(data.error || 'Rota kaydedilemedi');
      }
    } catch (error) {
      console.error('Save route error:', error);
      setError(error instanceof Error ? error.message : 'Rota kaydedilirken hata oluştu');
    } finally {
      setSaving(false);
    }
  };

  const handleClearRoute = () => {
    setOptimizedRoute(null);
    setError(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column - Configuration */}
      <div className="lg:col-span-1 space-y-6">
        {/* Customer Selection */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Müşteri Seçimi</h2>
          <div className="mb-4">
            <div className="text-sm text-gray-600 mb-2">
              Seçili: {selectedCustomers.length} / 12 müşteri
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(selectedCustomers.length / 12) * 100}%` }}
              ></div>
            </div>
          </div>
          <CustomerSelector
            customers={customers}
            selectedCustomers={selectedCustomers}
            onCustomerSelect={handleCustomerSelection}
          />
        </div>

        {/* Starting Point Selection */}
        {selectedCustomers.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Başlangıç Noktası</h2>
            <StartingPointSelector
              customers={customers}
              selectedStartingPoint={startingPoint}
              onStartingPointChange={setStartingPoint}
            />
          </div>
        )}

        {/* Action Buttons */}
        {selectedCustomers.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="space-y-3">
              <button
                onClick={handleOptimizeRoute}
                disabled={optimizing || !mapsLoaded}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white py-3 px-4 rounded-md font-medium transition-colors flex items-center justify-center"
              >
                {optimizing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Optimize Ediliyor...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Rotayı Optimize Et
                  </>
                )}
              </button>

              {optimizedRoute && (
                <>
                  <button
                    onClick={handleSaveRoute}
                    disabled={saving}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white py-3 px-4 rounded-md font-medium transition-colors flex items-center justify-center"
                  >
                    {saving ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Kaydediliyor...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Rotayı Kaydet
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleClearRoute}
                    className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-md font-medium transition-colors"
                  >
                    Temizle
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-red-800 text-sm">{error}</span>
            </div>
          </div>
        )}
      </div>

      {/* Right Column - Map and Summary */}
      <div className="lg:col-span-2 space-y-6">
        {/* Route Map */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Rota Haritası</h2>
          <RouteMap
            optimizedRoute={optimizedRoute}
            selectedCustomers={selectedCustomers}
            startingPoint={startingPoint}
            customers={customers}
          />
        </div>

        {/* Route Summary */}
        {optimizedRoute && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Rota Özeti</h2>
            <RouteSummary optimizedRoute={optimizedRoute} />
          </div>
        )}
      </div>
    </div>
  );
}