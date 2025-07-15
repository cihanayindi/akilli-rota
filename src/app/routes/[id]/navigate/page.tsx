'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { RouteWithStops, StopStatus, Coordinates } from '@/lib/types';
import { RouteNavigationMap } from '@/components/routes/RouteNavigationMap';
import { StopActions } from '@/components/routes/StopActions';

export default function RouteNavigationPage() {
  const params = useParams();
  const router = useRouter();
  const routeId = params.id as string;
  
  const [route, setRoute] = useState<RouteWithStops | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (routeId) {
      fetchRoute();
    }
  }, [routeId]);

  // Find the next pending stop when route loads
  useEffect(() => {
    if (route && route.stops.length > 0) {
      const nextPendingIndex = route.stops.findIndex(stop => stop.status === 'PENDING');
      if (nextPendingIndex !== -1) {
        setCurrentStopIndex(nextPendingIndex);
      }
    }
  }, [route]);

  const fetchRoute = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/routes/${routeId}`);
      const data = await response.json();
      
      if (response.ok) {
        if (data.route.status !== 'ACTIVE') {
          setError('Bu rota aktif değil. Sadece aktif rotalar için navigasyon kullanılabilir.');
          return;
        }
        setRoute(data.route);
      } else {
        setError(data.error || 'Rota bulunamadı');
      }
    } catch (error) {
      console.error('Error fetching route:', error);
      setError('Rota yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleStopUpdate = async (stopId: string, updates: { status?: StopStatus; paymentCollected?: number; notes?: string }) => {
    if (!route) return;

    setUpdating(true);
    try {
      const response = await fetch(`/api/routes/${routeId}/stops/${stopId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        await fetchRoute(); // Refresh route data
        
        // Move to next pending stop if current stop was completed
        if (updates.status === 'COMPLETED') {
          const nextPendingIndex = route.stops.findIndex((stop, index) => 
            index > currentStopIndex && stop.status === 'PENDING'
          );
          if (nextPendingIndex !== -1) {
            setCurrentStopIndex(nextPendingIndex);
          }
        }
      } else {
        const data = await response.json();
        alert('Durak güncellenemedi: ' + data.error);
      }
    } catch (error) {
      console.error('Error updating stop:', error);
      alert('Durak güncellenirken hata oluştu');
    } finally {
      setUpdating(false);
    }
  };

  const handleCompleteRoute = async () => {
    if (!route) return;
    
    const pendingStops = route.stops.filter(stop => stop.status === 'PENDING');
    if (pendingStops.length > 0) {
      const confirm = window.confirm(
        `${pendingStops.length} durak henüz tamamlanmadı. Rotayı yine de tamamlamak istiyor musunuz?`
      );
      if (!confirm) return;
    }

    setUpdating(true);
    try {
      const response = await fetch(`/api/routes/${routeId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'COMPLETED' }),
      });

      if (response.ok) {
        router.push(`/routes/${routeId}/summary`);
      } else {
        const data = await response.json();
        alert('Rota tamamlanamadı: ' + data.error);
      }
    } catch (error) {
      console.error('Error completing route:', error);
      alert('Rota tamamlanırken hata oluştu');
    } finally {
      setUpdating(false);
    }
  };

  const openInGoogleMaps = (stop: any) => {
    const address = stop.customer.address;
    let coordinates: Coordinates | null = null;

    if (address && typeof address === 'object' && 'coordinates' in address) {
      coordinates = address.coordinates as Coordinates;
    }

    if (coordinates) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${coordinates.lat},${coordinates.lng}`;
      window.open(url, '_blank');
    } else {
      alert('Bu durak için koordinat bilgisi bulunamadı');
    }
  };

  const formatPayment = (payment?: number | string | null) => {
    if (!payment) return '0.00';
    const paymentNumber = typeof payment === 'string' ? parseFloat(payment) : payment;
    return isNaN(paymentNumber) ? '0.00' : paymentNumber.toFixed(2);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error || !route) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="text-red-600 text-lg mb-4">{error || 'Rota bulunamadı'}</div>
          <button
            onClick={() => router.back()}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            ← Geri Dön
          </button>
        </div>
      </div>
    );
  }

  const currentStop = route.stops[currentStopIndex];
  const completedStops = route.stops.filter(stop => stop.status === 'COMPLETED').length;
  const totalPayments = route.stops.reduce((sum, stop) => {
    const payment = stop.paymentCollected || 0;
    const paymentNumber = typeof payment === 'string' ? parseFloat(payment) : Number(payment);
    return sum + (isNaN(paymentNumber) ? 0 : paymentNumber);
  }, 0);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.push(`/routes/${routeId}`)}
              className="text-blue-600 hover:text-blue-700"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-3xl font-bold text-gray-900">
              {route.name || `Rota ${route.id.slice(-6)}`}
            </h1>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 border border-blue-200">
              Navigasyon
            </span>
          </div>
          
          <button
            onClick={handleCompleteRoute}
            disabled={updating}
            className="bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white px-4 py-2 rounded-md font-medium transition-colors"
          >
            {updating ? 'Tamamlanıyor...' : 'Rotayı Tamamla'}
          </button>
        </div>
        
        {/* Progress Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-md p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{completedStops}/{route.stops.length}</div>
            <div className="text-sm text-gray-600">Tamamlanan Durak</div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-4 text-center">
            <div className="text-2xl font-bold text-green-600">₺{formatPayment(totalPayments)}</div>
            <div className="text-sm text-gray-600">Toplam Tahsilat</div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">
              {currentStopIndex + 1}/{route.stops.length}
            </div>
            <div className="text-sm text-gray-600">Mevcut Durak</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Rota İlerlemesi</span>
            <span className="text-sm text-gray-600">
              %{((completedStops / route.stops.length) * 100).toFixed(1)}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-blue-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${(completedStops / route.stops.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Current Stop Details */}
        <div className="space-y-6">
          {/* Current Stop Card */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">
                Durak {currentStop.stopOrder}: {currentStop.customer.companyName}
              </h2>
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                currentStop.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                currentStop.status === 'SKIPPED' ? 'bg-gray-100 text-gray-800' : 'bg-yellow-100 text-yellow-800'
              }`}>
                {currentStop.status === 'COMPLETED' ? 'Tamamlandı' :
                 currentStop.status === 'SKIPPED' ? 'Atlandı' : 'Bekliyor'}
              </span>
            </div>
            
            <div className="space-y-3">
              {currentStop.customer.contactPerson && (
                <div className="flex items-center">
                  <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="text-gray-700">{currentStop.customer.contactPerson}</span>
                </div>
              )}
              
              {currentStop.customer.phone && (
                <div className="flex items-center">
                  <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <a href={`tel:${currentStop.customer.phone}`} className="text-blue-600 hover:text-blue-700">
                    {currentStop.customer.phone}
                  </a>
                </div>
              )}
              
              <div className="flex items-start">
                <svg className="w-4 h-4 text-gray-400 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-gray-700">
                  {currentStop.customer.address && typeof currentStop.customer.address === 'object' && 'text' in currentStop.customer.address
                    ? (currentStop.customer.address as { text: string }).text
                    : 'Adres bilgisi yok'}
                </span>
              </div>
              
              {currentStop.paymentCollected && Number(currentStop.paymentCollected) > 0 && (
                <div className="flex items-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                  <span className="text-green-600 font-medium">
                    Tahsilat: ₺{formatPayment(Number(currentStop.paymentCollected))}
                  </span>
                </div>
              )}
              
              {currentStop.notes && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-sm text-gray-600 italic">"{currentStop.notes}"</div>
                </div>
              )}
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => openInGoogleMaps(currentStop)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md font-medium transition-colors flex items-center justify-center"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Navigasyon Başlat
              </button>
            </div>
          </div>

          {/* Stop Actions */}
          <StopActions
            stop={currentStop}
            onUpdate={handleStopUpdate}
            updating={updating}
          />

          {/* Stop Navigation */}
          {route.stops.length > 1 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Durak Geçişi</h3>
              <div className="flex space-x-3">
                <button
                  onClick={() => setCurrentStopIndex(Math.max(0, currentStopIndex - 1))}
                  disabled={currentStopIndex === 0}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-300 text-white py-2 px-4 rounded-md font-medium transition-colors"
                >
                  ← Önceki Durak
                </button>
                <button
                  onClick={() => setCurrentStopIndex(Math.min(route.stops.length - 1, currentStopIndex + 1))}
                  disabled={currentStopIndex === route.stops.length - 1}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-300 text-white py-2 px-4 rounded-md font-medium transition-colors"
                >
                  Sonraki Durak →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Map and Stops List */}
        <div className="space-y-6">
          {/* Route Map */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Rota Haritası</h2>
            <RouteNavigationMap 
              route={route} 
              currentStopIndex={currentStopIndex}
            />
          </div>

          {/* All Stops List */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Tüm Duraklar</h2>
            <div className="space-y-2">
              {route.stops.map((stop, index) => (
                <button
                  key={stop.id}
                  onClick={() => setCurrentStopIndex(index)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    index === currentStopIndex
                      ? 'border-blue-500 bg-blue-50'
                      : stop.status === 'COMPLETED'
                      ? 'border-green-200 bg-green-50'
                      : stop.status === 'SKIPPED'
                      ? 'border-gray-200 bg-gray-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        stop.status === 'COMPLETED' ? 'bg-green-600 text-white' :
                        stop.status === 'SKIPPED' ? 'bg-gray-600 text-white' :
                        index === currentStopIndex ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                      }`}>
                        {stop.stopOrder}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{stop.customer.companyName}</div>
                        {stop.paymentCollected && Number(stop.paymentCollected) > 0 && (
                          <div className="text-xs text-green-600">₺{formatPayment(stop.paymentCollected)}</div>
                        )}
                      </div>
                    </div>
                    <div className={`text-xs px-2 py-1 rounded-full ${
                      stop.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                      stop.status === 'SKIPPED' ? 'bg-gray-100 text-gray-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {stop.status === 'COMPLETED' ? 'Tamamlandı' :
                       stop.status === 'SKIPPED' ? 'Atlandı' : 'Bekliyor'}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}