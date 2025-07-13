'use client';

import Link from 'next/link';
import { RouteWithStops, RouteStatus } from '@/lib/types';

interface RouteCardProps {
  route: RouteWithStops;
  onDelete: (routeId: string) => void;
}

export function RouteCard({ route, onDelete }: RouteCardProps) {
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

  const formatDistance = (distanceInMeters?: number | null) => {
    if (!distanceInMeters) return 'Hesaplanmadı';
    const km = distanceInMeters / 1000;
    return `${km.toFixed(1)} km`;
  };

  const formatDuration = (durationInSeconds?: number | null) => {
    if (!durationInSeconds) return 'Hesaplanmadı';
    const minutes = Math.round(durationInSeconds / 60);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    if (hours > 0) {
      return `${hours}s ${remainingMinutes}d`;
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

  const completedStops = route.stops.filter(stop => stop.status === 'COMPLETED').length;
  const completionPercentage = route.stops.length > 0 ? (completedStops / route.stops.length) * 100 : 0;

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {route.name || `Rota ${route.id.slice(-6)}`}
              </h3>
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(route.status)}`}>
                {getStatusText(route.status)}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Oluşturulma: {formatDate(route.createdAt)}
            </p>
          </div>
          
          {/* Actions */}
          <div className="flex items-center space-x-2 ml-4">
            <Link
              href={`/routes/${route.id}`}
              className="text-blue-600 hover:text-blue-700 p-1"
              title="Rota Detayları"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </Link>
            
            {route.status === 'DRAFT' && (
              <Link
                href={`/routes/new?edit=${route.id}`}
                className="text-green-600 hover:text-green-700 p-1"
                title="Düzenle"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </Link>
            )}
            
            <button
              onClick={() => onDelete(route.id)}
              className="text-red-600 hover:text-red-700 p-1"
              title="Sil"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Route Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <div className="text-center">
            <div className="text-lg font-semibold text-gray-900">{route.stops.length}</div>
            <div className="text-xs text-gray-500">Durak</div>
          </div>
          
          <div className="text-center">
            <div className="text-lg font-semibold text-blue-600">
              {formatDistance(route.totalDistance)}
            </div>
            <div className="text-xs text-gray-500">Mesafe</div>
          </div>
          
          <div className="text-center">
            <div className="text-lg font-semibold text-green-600">
              {formatDuration(route.totalDuration)}
            </div>
            <div className="text-xs text-gray-500">Süre</div>
          </div>
          
          <div className="text-center">
            <div className="text-lg font-semibold text-purple-600">
              {route.totalPayments ? `₺${route.totalPayments.toFixed(2)}` : '₺0.00'}
            </div>
            <div className="text-xs text-gray-500">Tahsilat</div>
          </div>
        </div>

        {/* Progress Bar */}
        {route.status === 'ACTIVE' && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-600">İlerleme</span>
              <span className="text-gray-900 font-medium">
                {completedStops}/{route.stops.length} tamamlandı
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Customer List Preview */}
        <div className="border-t border-gray-100 pt-3">
          <div className="text-sm text-gray-600 mb-2">Müşteriler:</div>
          <div className="flex flex-wrap gap-1">
            {route.stops.slice(0, 3).map((stop, index) => (
              <span
                key={stop.id}
                className="inline-flex items-center bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded"
              >
                {index + 1}. {stop.customer.companyName}
              </span>
            ))}
            {route.stops.length > 3 && (
              <span className="inline-flex items-center bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded">
                +{route.stops.length - 3} daha
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="border-t border-gray-100 pt-3 mt-3">
          <div className="flex justify-between items-center">
            <div className="flex space-x-2">
              {route.status === 'DRAFT' && (
                <Link
                  href={`/routes/${route.id}/start`}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-1.5 rounded font-medium transition-colors"
                >
                  Başlat
                </Link>
              )}
              
              {route.status === 'ACTIVE' && (
                <Link
                  href={`/routes/${route.id}/navigate`}
                  className="bg-green-600 hover:bg-green-700 text-white text-sm px-3 py-1.5 rounded font-medium transition-colors"
                >
                  Devam Et
                </Link>
              )}
            </div>
            
            <Link
              href={`/routes/${route.id}`}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Detayları Görüntüle →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}