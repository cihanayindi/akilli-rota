'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { RouteWithStops } from '@/lib/types';

export default function RouteSummaryPage() {
  const params = useParams();
  const router = useRouter();
  const routeId = params.id as string;
  
  const [route, setRoute] = useState<RouteWithStops | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
        if (data.route.status !== 'COMPLETED') {
          setError('Bu rota henüz tamamlanmamış. Özet sadece tamamlanan rotalar için görüntülenebilir.');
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

  const formatDistance = (distanceInKm?: number | string | null) => {
    if (!distanceInKm) return 'Hesaplanmadı';
    const distance = typeof distanceInKm === 'string' ? parseFloat(distanceInKm) : distanceInKm;
    if (isNaN(distance) || distance < 0) return 'Hesaplanmadı';
    return `${distance.toFixed(1)} km`;
  };

  const formatDuration = (durationInMinutes?: number | string | null) => {
    if (!durationInMinutes) return 'Hesaplanmadı';
    const duration = typeof durationInMinutes === 'string' ? parseInt(durationInMinutes) : durationInMinutes;
    if (isNaN(duration) || duration < 0) return 'Hesaplanmadı';
    
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    
    if (hours > 0) {
      return `${hours}s ${minutes}d`;
    }
    return `${minutes}d`;
  };

  const formatPayment = (payment?: number | string | null) => {
    if (!payment) return '0.00';
    const paymentNumber = typeof payment === 'string' ? parseFloat(payment) : payment;
    return isNaN(paymentNumber) ? '0.00' : paymentNumber.toFixed(2);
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

  const calculateRouteDuration = () => {
    if (!route || !route.createdAt || !route.completedAt) return 'Hesaplanmadı';
    
    const start = new Date(route.createdAt);
    const end = new Date(route.completedAt);
    const diffMs = end.getTime() - start.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}s ${diffMinutes}d`;
    }
    return `${diffMinutes}d`;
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

  const completedStops = route.stops.filter(stop => stop.status === 'COMPLETED').length;
  const skippedStops = route.stops.filter(stop => stop.status === 'SKIPPED').length;
  const totalPayments = route.stops.reduce((sum, stop) => {
    const payment = stop.paymentCollected || 0;
    const paymentNumber = typeof payment === 'string' ? parseFloat(payment) : payment;
    return sum + (isNaN(paymentNumber) ? 0 : paymentNumber);
  }, 0);

  const completionRate = route.stops.length > 0 ? (completedStops / route.stops.length) * 100 : 0;
  const estimatedFuelCost = route.totalDistance ? (route.totalDistance * 8) : 0; // 8 TL per km estimate

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Rota Tamamlandı!</h1>
        <h2 className="text-xl text-gray-600">{route.name || `Rota ${route.id.slice(-6)}`}</h2>
        <div className="text-sm text-gray-500 mt-2">
          {formatDate(route.createdAt)} - {route.completedAt && formatDate(route.completedAt)}
        </div>
      </div>

      {/* Key Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6 text-center border-l-4 border-blue-500">
          <div className="text-3xl font-bold text-blue-600">{completedStops}/{route.stops.length}</div>
          <div className="text-sm text-gray-600 mt-1">Tamamlanan Durak</div>
          <div className="text-xs text-gray-500 mt-1">%{completionRate.toFixed(1)} başarı oranı</div>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6 text-center border-l-4 border-green-500">
          <div className="text-3xl font-bold text-green-600">₺{formatPayment(totalPayments)}</div>
          <div className="text-sm text-gray-600 mt-1">Toplam Tahsilat</div>
          <div className="text-xs text-gray-500 mt-1">{completedStops} duraktan tahsilat</div>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6 text-center border-l-4 border-purple-500">
          <div className="text-3xl font-bold text-purple-600">{formatDistance(route.totalDistance)}</div>
          <div className="text-sm text-gray-600 mt-1">Toplam Mesafe</div>
          <div className="text-xs text-gray-500 mt-1">Optimize edilmiş rota</div>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6 text-center border-l-4 border-orange-500">
          <div className="text-3xl font-bold text-orange-600">{calculateRouteDuration()}</div>
          <div className="text-sm text-gray-600 mt-1">Toplam Süre</div>
          <div className="text-xs text-gray-500 mt-1">Başlangıçtan bitişe</div>
        </div>
      </div>

      {/* Detailed Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Route Performance */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Rota Performansı</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Tamamlanan Duraklar</span>
              <span className="font-semibold text-green-600">{completedStops}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Atlanan Duraklar</span>
              <span className="font-semibold text-yellow-600">{skippedStops}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Başarı Oranı</span>
              <span className="font-semibold text-blue-600">%{completionRate.toFixed(1)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Tahmini Süre</span>
              <span className="font-semibold text-gray-700">{formatDuration(route.totalDuration)}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Gerçek Süre</span>
              <span className="font-semibold text-gray-700">{calculateRouteDuration()}</span>
            </div>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Mali Özet</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Toplam Tahsilat</span>
              <span className="font-semibold text-green-600">₺{formatPayment(totalPayments)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Tahmini Yakıt Maliyeti</span>
              <span className="font-semibold text-red-600">₺{estimatedFuelCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Net Gelir (Tahmini)</span>
              <span className="font-semibold text-blue-600">₺{(totalPayments - estimatedFuelCost).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Ortalama Tahsilat/Durak</span>
              <span className="font-semibold text-purple-600">
                ₺{completedStops > 0 ? (totalPayments / completedStops).toFixed(2) : '0.00'}
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Kilometre Başına Maliyet</span>
              <span className="font-semibold text-gray-700">
                ₺{route.totalDistance ? (estimatedFuelCost / route.totalDistance).toFixed(2) : '0.00'}/km
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stop Details */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Durak Detayları</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sıra</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Müşteri</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Durum</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tahsilat</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notlar</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {route.stops.map((stop) => (
                <tr key={stop.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {stop.stopOrder}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{stop.customer.companyName}</div>
                    {stop.customer.contactPerson && (
                      <div className="text-sm text-gray-500">{stop.customer.contactPerson}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      stop.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                      stop.status === 'SKIPPED' ? 'bg-gray-100 text-gray-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {stop.status === 'COMPLETED' ? 'Tamamlandı' :
                       stop.status === 'SKIPPED' ? 'Atlandı' : 'Bekliyor'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {stop.paymentCollected && Number(stop.paymentCollected) > 0 ? (
                      <span className="text-green-600 font-medium">₺{formatPayment(stop.paymentCollected)}</span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                    {stop.notes ? (
                      <span className="italic">"{stop.notes}"</span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          href={`/routes/${routeId}`}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md font-medium transition-colors text-center"
        >
          Rota Detaylarını Görüntüle
        </Link>
        <Link
          href="/routes"
          className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-md font-medium transition-colors text-center"
        >
          Tüm Rotalara Dön
        </Link>
        <Link
          href="/routes/new"
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-md font-medium transition-colors text-center"
        >
          Yeni Rota Oluştur
        </Link>
      </div>
    </div>
  );
}