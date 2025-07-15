'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { RouteWithStops, RouteStatus, StopStatus } from '@/lib/types';
import { RouteDetailMap } from '@/components/routes/RouteDetailMap';

export default function RouteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const routeId = params.id as string;
  
  const [route, setRoute] = useState<RouteWithStops | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (routeId) {
      fetchRoute();
    }
  }, [routeId]);

  const fetchRoute = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/routes/${routeId}`);
      const data = await response.json();
      
      if (response.ok) {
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

  const handleStatusUpdate = async (newStatus: RouteStatus) => {
    if (!route) return;

    setUpdating(true);
    try {
      const response = await fetch(`/api/routes/${routeId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        await fetchRoute(); // Refresh route data
      } else {
        const data = await response.json();
        alert('Durum güncellenemedi: ' + data.error);
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Durum güncellenirken hata oluştu');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!route) return;
    
    if (!confirm(`"${route.name || 'Bu rota'}" silinecek. Bu işlem geri alınamaz. Emin misiniz?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/routes/${routeId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.push('/routes');
      } else {
        const data = await response.json();
        alert('Rota silinemedi: ' + data.error);
      }
    } catch (error) {
      console.error('Error deleting route:', error);
      alert('Rota silinirken hata oluştu');
    }
  };

  const getStatusColor = (status: RouteStatus) => {
    switch (status) {
      case 'DRAFT':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'ACTIVE':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'COMPLETED':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: RouteStatus) => {
    switch (status) {
      case 'DRAFT':
        return 'Taslak';
      case 'ACTIVE':
        return 'Aktif';
      case 'COMPLETED':
        return 'Tamamlandı';
      default:
        return status;
    }
  };

  const getStopStatusColor = (status: StopStatus) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'SKIPPED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStopStatusText = (status: StopStatus) => {
    switch (status) {
      case 'PENDING':
        return 'Bekliyor';
      case 'COMPLETED':
        return 'Tamamlandı';
      case 'SKIPPED':
        return 'Atlandı';
      default:
        return status;
    }
  };

  const formatDistance = (distanceInKm?: number | string | null) => {
    if (!distanceInKm) return 'Hesaplanmadı';
    
    // Convert to number if it's a string
    const distance = typeof distanceInKm === 'string' ? parseFloat(distanceInKm) : distanceInKm;
    
    // Check if it's a valid number
    if (isNaN(distance) || distance < 0) return 'Hesaplanmadı';
    
    return `${distance.toFixed(1)} km`;
  };

  const formatDuration = (durationInMinutes?: number | string | null) => {
    if (!durationInMinutes) return 'Hesaplanmadı';
    
    // Convert to number if it's a string
    const duration = typeof durationInMinutes === 'string' ? parseInt(durationInMinutes) : durationInMinutes;
    
    // Check if it's a valid number
    if (isNaN(duration) || duration < 0) return 'Hesaplanmadı';
    
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    
    if (hours > 0) {
      return `${hours}s ${minutes}d`;
    }
    return `${minutes}d`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
          <Link
            href="/routes"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            ← Rotalara Dön
          </Link>
        </div>
      </div>
    );
  }

  const completedStops = route.stops.filter(stop => stop.status === 'COMPLETED').length;
  const totalPayments = route.stops.reduce((sum, stop) => {
    const payment = stop.paymentCollected || 0;
    const paymentNumber = typeof payment === 'string' ? parseFloat(payment) : payment;
    return sum + (isNaN(paymentNumber) ? 0 : paymentNumber);
  }, 0);
  const completionPercentage = route.stops.length > 0 ? (completedStops / route.stops.length) * 100 : 0;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <Link
              href="/routes"
              className="text-blue-600 hover:text-blue-700"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">
              {route.name || `Rota ${route.id.slice(-6)}`}
            </h1>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(route.status)}`}>
              {getStatusText(route.status)}
            </span>
          </div>
          
          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            {route.status === 'DRAFT' && (
              <>
                <Link
                  href={`/routes/new?edit=${route.id}`}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
                >
                  Düzenle
                </Link>
                <button
                  onClick={() => handleStatusUpdate('ACTIVE')}
                  disabled={updating}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-4 py-2 rounded-md font-medium transition-colors"
                >
                  {updating ? 'Başlatılıyor...' : 'Rotayı Başlat'}
                </button>
              </>
            )}
            
            {route.status === 'ACTIVE' && (
              <Link
                href={`/routes/${route.id}/navigate`}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
              >
                Navigasyona Devam
              </Link>
            )}
            
            <button
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
            >
              Sil
            </button>
          </div>
        </div>
        
        <div className="text-sm text-gray-600">
          Oluşturulma: {formatDate(route.createdAt)}
          {route.completedAt && (
            <span className="ml-4">
              Tamamlanma: {formatDate(route.completedAt)}
            </span>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-gray-900">{route.stops.length}</div>
          <div className="text-sm text-gray-600">Toplam Durak</div>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-blue-600">
            {formatDistance(route.totalDistance)}
          </div>
          <div className="text-sm text-gray-600">Toplam Mesafe</div>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-green-600">
            {formatDuration(route.totalDuration)}
          </div>
          <div className="text-sm text-gray-600">Tahmini Süre</div>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-purple-600">
            ₺{formatPayment(totalPayments)}
          </div>
          <div className="text-sm text-gray-600">Toplam Tahsilat</div>
        </div>
      </div>

      {/* Progress Bar for Active Routes */}
      {route.status === 'ACTIVE' && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Rota İlerlemesi</h2>
            <span className="text-sm text-gray-600">
              {completedStops}/{route.stops.length} durak tamamlandı
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-blue-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
          <div className="text-sm text-gray-600 mt-2">
            %{completionPercentage.toFixed(1)} tamamlandı
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Route Map */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Rota Haritası</h2>
          <RouteDetailMap route={route} />
        </div>

        {/* Stops List */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Duraklar</h2>
          <div className="space-y-3">
            {route.stops.map((stop, index) => (
              <div key={stop.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                        {stop.stopOrder}
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900">
                        {stop.customer.companyName}
                      </h3>
                      {stop.customer.contactPerson && (
                        <p className="text-xs text-gray-600">
                          {stop.customer.contactPerson}
                        </p>
                      )}
                      <div className="text-xs text-gray-500 mt-1">
                        {stop.customer.address && typeof stop.customer.address === 'object' && 'text' in stop.customer.address
                          ? (stop.customer.address as { text: string }).text
                          : 'Adres bilgisi yok'}
                      </div>
                      {stop.customer.phone && (
                        <div className="text-xs text-gray-500 mt-1">
                          📞 {stop.customer.phone}
                        </div>
                      )}
                      {stop.paymentCollected && Number(stop.paymentCollected) > 0 && (
                        <div className="text-xs text-green-600 font-medium mt-1">
                          Tahsilat: ₺{formatPayment(stop.paymentCollected)}
                        </div>
                      )}
                      {stop.notes && (
                        <div className="text-xs text-gray-600 mt-1 italic">
                          "{stop.notes}"
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 ml-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStopStatusColor(stop.status)}`}>
                      {getStopStatusText(stop.status)}
                    </span>
                  </div>
                </div>
                
                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => {
                      const address = stop.customer.address as { coordinates?: { lat: number; lng: number } };
                      if (address?.coordinates) {
                        const url = `https://www.google.com/maps/dir/?api=1&destination=${address.coordinates.lat},${address.coordinates.lng}`;
                        window.open(url, '_blank');
                      }
                    }}
                    className="text-blue-600 hover:text-blue-700 text-xs font-medium"
                  >
                    Google Maps'te Aç →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}