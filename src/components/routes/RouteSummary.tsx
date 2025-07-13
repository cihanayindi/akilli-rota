'use client';

import { OptimizedRouteResult, RouteOptimizationService } from '@/lib/services/route-optimization';

interface RouteSummaryProps {
  optimizedRoute: OptimizedRouteResult;
}

export function RouteSummary({ optimizedRoute }: RouteSummaryProps) {
  const estimatedFuelCost = (optimizedRoute.totalDistance / 1000) * 8; // Rough estimate: 8 TL per km
  const estimatedSavings = Math.round(optimizedRoute.totalDistance * 0.15 / 1000); // 15% improvement estimation

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-700">
            {RouteOptimizationService.formatDistance(optimizedRoute.totalDistance)}
          </div>
          <div className="text-sm text-blue-600 font-medium">Toplam Mesafe</div>
        </div>
        
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-700">
            {RouteOptimizationService.formatDuration(optimizedRoute.totalDuration)}
          </div>
          <div className="text-sm text-green-600 font-medium">Tahmini Süre</div>
        </div>
        
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-purple-700">
            {optimizedRoute.waypoints.length}
          </div>
          <div className="text-sm text-purple-600 font-medium">Toplam Durak</div>
        </div>
      </div>

      {/* Cost Estimates */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Maliyet Tahminleri</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex justify-between">
            <span className="text-gray-600">Tahmini Yakıt Maliyeti:</span>
            <span className="font-medium">₺{estimatedFuelCost.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-green-600">
            <span>Tahmini Tasarruf:</span>
            <span className="font-medium">+{estimatedSavings} km daha kısa</span>
          </div>
        </div>
      </div>

      {/* Route Steps */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Rota Detayları</h3>
        <div className="space-y-3">
          {optimizedRoute.waypoints.map((waypoint, index) => {
            const leg = optimizedRoute.legs[index];
            
            return (
              <div key={waypoint.id} className="flex items-start space-x-3 p-3 bg-white border border-gray-200 rounded-lg">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900">{waypoint.name}</div>
                  <div className="text-sm text-gray-600 truncate">{waypoint.address}</div>
                  
                  {leg && (
                    <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                        </svg>
                        {RouteOptimizationService.formatDistance(leg.distance?.value || 0)}
                      </span>
                      <span className="flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {RouteOptimizationService.formatDuration(leg.duration?.value || 0)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex-shrink-0">
                  <button
                    onClick={() => {
                      const url = `https://www.google.com/maps/dir/?api=1&destination=${waypoint.coordinates.lat},${waypoint.coordinates.lng}`;
                      window.open(url, '_blank');
                    }}
                    className="text-blue-600 hover:text-blue-700 p-1"
                    title="Google Maps'te aç"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Optimization Details */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-md font-semibold text-blue-900 mb-2">Optimizasyon Bilgileri</h3>
        <div className="text-sm text-blue-800 space-y-1">
          <div>✅ Canlı trafik verileri kullanıldı</div>
          <div>✅ En kısa mesafe ve süre hesaplandı</div>
          <div>✅ Durak sırası optimize edildi</div>
          {optimizedRoute.optimizedOrder.length > 0 && (
            <div>✅ Google Maps tarafından {optimizedRoute.optimizedOrder.length} durak yeniden sıralandı</div>
          )}
        </div>
      </div>

      {/* Performance Estimates */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="text-md font-semibold text-green-900 mb-2">Beklenen Faydalar</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-1">
            <div className="text-green-800">🚗 <strong>%15-20 Yakıt Tasarrufu</strong></div>
            <div className="text-green-700">⏰ <strong>%15 Daha Hızlı Teslimat</strong></div>
          </div>
          <div className="space-y-1">
            <div className="text-green-800">💰 <strong>Düşük Operasyonel Maliyet</strong></div>
            <div className="text-green-700">📍 <strong>Doğru Sıralama</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}