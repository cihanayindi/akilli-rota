'use client';

import React from 'react';
import Link from 'next/link';
import { RouteWithStops, RouteStatus } from '@/lib/types';
import { HoverLift, FadeIn } from '@/components/ui/Animations';
import { useToast } from '@/components/ui/Toast';

interface RouteCardProps {
  route: RouteWithStops;
  onDelete: (routeId: string) => void;
}

export const RouteCard = React.memo(function RouteCard({ route, onDelete }: RouteCardProps) {
  const { showSuccess, showError } = useToast();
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

  const handleDelete = async () => {
    try {
      await onDelete(route.id);
      showSuccess(`Rota "${route.name || `Rota ${route.id.slice(-6)}`}" başarıyla silindi`);
    } catch (error) {
      showError('Rota silinirken bir hata oluştu');
    }
  };

  return (
    <HoverLift>
      <FadeIn>
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg transition-all duration-300 touch-manipulation overflow-hidden group">
      <div className="p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-3 gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                {route.name || `Rota ${route.id.slice(-6)}`}
              </h3>
              <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold border-2 self-start ${getStatusColor(route.status)}`}>
                {getStatusText(route.status)}
              </span>
            </div>
            <div className="flex items-center mt-2 text-sm text-gray-600">
              <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="truncate">{formatDate(route.createdAt)}</span>
            </div>
          </div>
          
          {/* Actions - Larger touch targets for mobile */}
          <div className="flex items-center space-x-2 self-start">
            <Link
              href={`/routes/${route.id}`}
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 p-3 sm:p-2 rounded-lg transition-colors touch-manipulation"
              title="Rota Detayları"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </Link>
            
            {route.status === 'DRAFT' && (
              <Link
                href={`/routes/new?edit=${route.id}`}
                className="text-green-600 hover:text-green-700 hover:bg-green-50 p-3 sm:p-2 rounded-lg transition-colors touch-manipulation"
                title="Düzenle"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </Link>
            )}
            
            <button
              onClick={handleDelete}
              className="text-red-600 hover:text-red-700 hover:bg-red-50 p-3 sm:p-2 rounded-lg transition-colors touch-manipulation button-press"
              title="Sil"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Route Stats - Mobile optimized */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6 sm:grid-cols-4">
          <div className="bg-gray-50 rounded-lg p-2.5 sm:p-3 text-center border border-gray-200">
            <div className="text-xl sm:text-2xl font-bold text-gray-800">{route.stops.length}</div>
            <div className="text-xs sm:text-sm text-gray-600 font-medium">Durak</div>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-2.5 sm:p-3 text-center border border-blue-200">
            <div className="text-xl sm:text-2xl font-bold text-blue-700 truncate">
              {formatDistance(route.totalDistance)}
            </div>
            <div className="text-xs sm:text-sm text-blue-600 font-medium">Mesafe</div>
          </div>
          
          <div className="bg-green-50 rounded-lg p-2.5 sm:p-3 text-center border border-green-200">
            <div className="text-xl sm:text-2xl font-bold text-green-700 truncate">
              {formatDuration(route.totalDuration)}
            </div>
            <div className="text-xs sm:text-sm text-green-600 font-medium">Süre</div>
          </div>
          
          <div className="bg-purple-50 rounded-lg p-2.5 sm:p-3 text-center border border-purple-200">
            <div className="text-lg sm:text-2xl font-bold text-purple-700 truncate">
              ₺{(() => {
                if (!route.totalPayments) return '0.00';
                const payment = typeof route.totalPayments === 'string' ? parseFloat(route.totalPayments) : route.totalPayments;
                return isNaN(payment) ? '0.00' : payment.toFixed(2);
              })()}
            </div>
            <div className="text-xs sm:text-sm text-purple-600 font-medium">Tahsilat</div>
          </div>
        </div>

        {/* Progress Bar */}
        {route.status === 'ACTIVE' && (
          <div className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between text-sm mb-3">
              <span className="text-blue-800 font-semibold">Rota İlerlemesi</span>
              <span className="text-blue-900 font-bold">
                {completedStops}/{route.stops.length} tamamlandı
              </span>
            </div>
            <div className="w-full bg-blue-100 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <div className="text-xs text-blue-700 mt-2 text-center font-medium">
              %{completionPercentage.toFixed(1)} tamamlandı
            </div>
          </div>
        )}

        {/* Customer List Preview */}
        <div className="border-t border-gray-200 pt-4">
          <div className="flex items-center text-sm text-gray-700 mb-3 font-semibold">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Müşteriler
          </div>
          <div className="flex flex-wrap gap-2">
            {route.stops.slice(0, 3).map((stop, index) => (
              <span
                key={stop.id}
                className="inline-flex items-center bg-white border border-gray-300 text-gray-800 text-sm px-3 py-1.5 rounded-lg shadow-sm"
              >
                <span className="w-5 h-5 bg-gray-600 text-white text-xs rounded-full flex items-center justify-center mr-2">
                  {index + 1}
                </span>
                {stop.customer.companyName}
              </span>
            ))}
            {route.stops.length > 3 && (
              <span className="inline-flex items-center bg-gray-100 border border-gray-300 text-gray-600 text-sm px-3 py-1.5 rounded-lg">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                {route.stops.length - 3} daha
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="border-t border-gray-200 pt-4 mt-4">
          <div className="flex justify-between items-center">
            <div className="flex space-x-3">
              {route.status === 'DRAFT' && (
                <Link
                  href={`/routes/${route.id}`}
                  prefetch={true}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-sm px-4 py-2.5 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  <svg className="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6-4h8m-9 8h10a1 1 0 001-1V7a1 1 0 00-1-1H6a1 1 0 00-1 1v8a1 1 0 001 1z" />
                  </svg>
                  Başlat
                </Link>
              )}
              
              {route.status === 'ACTIVE' && (
                <Link
                  href={`/routes/${route.id}/navigate`}
                  prefetch={true}
                  className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white text-sm px-4 py-2.5 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  <svg className="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  Devam Et
                </Link>
              )}
              
              {route.status === 'COMPLETED' && (
                <Link
                  href={`/routes/${route.id}/summary`}
                  prefetch={true}
                  className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white text-sm px-4 py-2.5 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  <svg className="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Özet
                </Link>
              )}
            </div>
            
            <Link
              href={`/routes/${route.id}`}
              prefetch={true}
              className="text-blue-600 hover:text-blue-700 text-sm font-semibold hover:bg-blue-50 px-3 py-2 rounded-lg transition-colors"
            >
              Detaylar →
            </Link>
          </div>
        </div>
      </div>
        </div>
      </FadeIn>
    </HoverLift>
  );
});