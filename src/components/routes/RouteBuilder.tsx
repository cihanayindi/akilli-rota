'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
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
  const [routeName, setRouteName] = useState<string>('');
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

  const handleCustomerSelection = useCallback((customerId: string, selected: boolean) => {
    if (selected) {
      if (selectedCustomers.length >= 12) {
        alert('Maksimum 12 durak ekleyebilirsiniz');
        return;
      }
      const customer = customers.find(c => c.id === customerId);
      if (customer) {
        setSelectedCustomers(prev => [...prev, customer]);
      }
    } else {
      setSelectedCustomers(prev => prev.filter(c => c.id !== customerId));
    }
    
    // Clear previous optimization when selection changes
    setOptimizedRoute(null);
    setError(null);
  }, [selectedCustomers.length, customers]);

  const handleOptimizeRoute = useCallback(async () => {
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
  }, [selectedCustomers, startingPoint, customers, mapsLoaded]);

  const handleSaveRoute = async () => {
    if (!optimizedRoute) {
      setError('Önce rotayı optimize edin');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      // Use custom name or generate one if empty
      const finalRouteName = routeName.trim() || RouteOptimizationService.generateRouteName(optimizedRoute.waypoints);
      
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
        name: finalRouteName,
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

  const handleClearRoute = useCallback(() => {
    setOptimizedRoute(null);
    setError(null);
  }, []);

  // Memoize expensive computations
  const progressPercentage = useMemo(() => {
    return (selectedCustomers.length / 12) * 100;
  }, [selectedCustomers.length]);

  const showWarning = useMemo(() => {
    return selectedCustomers.length >= 10;
  }, [selectedCustomers.length]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Column - Configuration */}
      <div className="lg:col-span-1 space-y-8">
        {/* Route Name */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <svg className="w-5 h-5 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            Rota Adı
          </h2>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Örn: Pazartesi Sabah Rotası"
              value={routeName}
              onChange={(e) => setRouteName(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              maxLength={100}
            />
            <div className="text-sm">
              {routeName.trim() ? (
                <div className="flex items-center text-green-700 bg-green-50 px-3 py-2 rounded-lg">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Özel ad: "{routeName.trim()}"
                </div>
              ) : (
                <div className="flex items-center text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Boş bırakılırsa otomatik ad verilecek
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Customer Selection */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <svg className="w-5 h-5 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Müşteri Seçimi
          </h2>
          <div className="mb-6">
            <div className="flex items-center justify-between text-sm font-medium text-gray-700 mb-3">
              <span>Seçili müşteriler</span>
              <span className="text-blue-600">{selectedCustomers.length} / 12</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
            {showWarning && (
              <div className="mt-3 flex items-center text-sm">
                <svg className="w-4 h-4 text-amber-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.732 15.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <span className="text-amber-700">Maksimum durak sayısına yaklaşıyorsunuz</span>
              </div>
            )}
          </div>
          <CustomerSelector
            customers={customers}
            selectedCustomers={selectedCustomers}
            onCustomerSelect={handleCustomerSelection}
          />
        </div>

        {/* Starting Point Selection */}
        {selectedCustomers.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <svg className="w-5 h-5 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Başlangıç Noktası
            </h2>
            <StartingPointSelector
              customers={customers}
              selectedStartingPoint={startingPoint}
              onStartingPointChange={setStartingPoint}
            />
          </div>
        )}

        {/* Action Buttons */}
        {selectedCustomers.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
            <div className="space-y-4">
              <button
                onClick={handleOptimizeRoute}
                disabled={optimizing || !mapsLoaded}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-400 text-white py-4 px-6 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none disabled:hover:shadow-lg"
              >
                {optimizing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    Optimize Ediliyor...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                    className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-300 disabled:to-gray-400 text-white py-4 px-6 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none disabled:hover:shadow-lg"
                  >
                    {saving ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                        Kaydediliyor...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Rotayı Kaydet
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleClearRoute}
                    className="w-full bg-gray-500 hover:bg-gray-600 text-white py-3 px-6 rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                  >
                    <svg className="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Temizle
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 rounded-lg p-6 shadow-md">
            <div className="flex items-start">
              <svg className="w-6 h-6 text-red-500 mr-3 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h4 className="text-red-800 font-semibold mb-1">Hata Oluştu</h4>
                <p className="text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Column - Map and Summary */}
      <div className="lg:col-span-2 space-y-8">
        {/* Route Map */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <svg className="w-5 h-5 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            Rota Haritası
          </h2>
          <RouteMap
            optimizedRoute={optimizedRoute}
            selectedCustomers={selectedCustomers}
            startingPoint={startingPoint}
            customers={customers}
          />
        </div>

        {/* Route Summary */}
        {optimizedRoute && (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <svg className="w-5 h-5 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Rota Özeti
            </h2>
            <RouteSummary optimizedRoute={optimizedRoute} />
          </div>
        )}
      </div>
    </div>
  );
}