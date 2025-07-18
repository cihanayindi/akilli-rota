'use client';

import { useState, useEffect } from 'react';
import { VisitHistory, Customer, Route, VisitType, VISIT_TYPE_LABELS } from '@/lib/types';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

interface VisitHistoryWithRelations extends VisitHistory {
  customer: Pick<Customer, 'id' | 'companyName' | 'contactPerson' | 'phone'>;
  route?: Pick<Route, 'id' | 'name' | 'status'> | null;
}

interface VisitHistoryTimelineProps {
  customerId?: string;
  routeId?: string;
  limit?: number;
  showCustomerInfo?: boolean;
}

export function VisitHistoryTimeline({
  customerId,
  routeId,
  limit = 10,
  showCustomerInfo = true
}: VisitHistoryTimelineProps) {
  const [visits, setVisits] = useState<VisitHistoryWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchVisitHistory();
  }, [customerId, routeId, limit]);

  const fetchVisitHistory = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        limit: limit.toString(),
        ...(customerId && { customerId }),
        ...(routeId && { routeId })
      });

      const response = await fetch(`/api/visit-history?${params}`);
      if (!response.ok) throw new Error('Failed to fetch visit history');
      
      const data = await response.json();
      setVisits(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="flex items-start space-x-3">
              <div className="w-3 h-3 bg-gray-300 rounded-full mt-2"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                <div className="h-3 bg-gray-300 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 text-red-600">
        <p>Hata: {error}</p>
        <button
          onClick={fetchVisitHistory}
          className="mt-2 px-4 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
        >
          Tekrar Dene
        </button>
      </div>
    );
  }

  if (visits.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Henüz ziyaret kaydı bulunmuyor.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {visits.map((visit, index) => (
        <VisitHistoryItem
          key={visit.id}
          visit={visit}
          showCustomerInfo={showCustomerInfo}
          isLast={index === visits.length - 1}
        />
      ))}
    </div>
  );
}

interface VisitHistoryItemProps {
  visit: VisitHistoryWithRelations;
  showCustomerInfo: boolean;
  isLast: boolean;
}

function VisitHistoryItem({ visit, showCustomerInfo, isLast }: VisitHistoryItemProps) {
  const getVisitTypeIcon = (type: VisitType) => {
    switch (type) {
      case 'DELIVERY':
        return '📦';
      case 'COLLECTION':
        return '💰';
      case 'MEETING':
        return '🤝';
      case 'MAINTENANCE':
        return '🔧';
      default:
        return '📋';
    }
  };

  const getStatusColor = (success: boolean) => {
    return success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  const getStatusIcon = (success: boolean) => {
    return success ? '✅' : '❌';
  };

  return (
    <div className="relative">
      {/* Timeline line */}
      {!isLast && (
        <div className="absolute left-6 top-8 w-0.5 h-full bg-gray-200"></div>
      )}
      
      <div className="flex items-start space-x-4">
        {/* Timeline dot */}
        <div className={`
          flex items-center justify-center w-12 h-12 rounded-full text-lg
          ${visit.success ? 'bg-green-100' : 'bg-red-100'}
        `}>
          {getVisitTypeIcon(visit.visitType)}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <span className="font-medium text-gray-900">
                    {VISIT_TYPE_LABELS[visit.visitType]}
                  </span>
                  <span className={`
                    px-2 py-1 rounded-full text-xs font-medium
                    ${getStatusColor(visit.success)}
                  `}>
                    {getStatusIcon(visit.success)}
                    {visit.success ? 'Başarılı' : 'Başarısız'}
                  </span>
                </div>
                
                {showCustomerInfo && (
                  <p className="text-sm text-gray-600">
                    {visit.customer.companyName}
                    {visit.customer.contactPerson && ` - ${visit.customer.contactPerson}`}
                  </p>
                )}
              </div>
              
              <div className="text-right text-sm text-gray-500">
                <div>{format(new Date(visit.visitDate), 'dd MMM yyyy', { locale: tr })}</div>
                <div>{format(new Date(visit.visitDate), 'HH:mm')}</div>
              </div>
            </div>

            {/* Details */}
            <div className="space-y-2">
              {visit.paymentCollected && (
                <div className="flex items-center space-x-2 text-sm">
                  <span className="text-gray-600">Tahsilat:</span>
                  <span className="font-medium text-green-600">
                    ₺{visit.paymentCollected.toLocaleString('tr-TR')}
                  </span>
                </div>
              )}

              {visit.duration && (
                <div className="flex items-center space-x-2 text-sm">
                  <span className="text-gray-600">Süre:</span>
                  <span className="text-gray-900">{visit.duration} dakika</span>
                </div>
              )}

              {visit.route && (
                <div className="flex items-center space-x-2 text-sm">
                  <span className="text-gray-600">Rota:</span>
                  <span className="text-gray-900">{visit.route.name || `Rota #${visit.route.id.slice(-8)}`}</span>
                </div>
              )}

              {visit.notes && (
                <div className="text-sm">
                  <span className="text-gray-600">Notlar:</span>
                  <p className="text-gray-900 mt-1">{visit.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Visit History Stats component
interface VisitHistoryStatsProps {
  customerId?: string;
  routeId?: string;
}

export function VisitHistoryStats({ customerId, routeId }: VisitHistoryStatsProps) {
  const [stats, setStats] = useState({
    totalVisits: 0,
    successfulVisits: 0,
    totalPayments: 0,
    avgDuration: 0,
    visitsByType: {} as Record<VisitType, number>
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [customerId, routeId]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        ...(customerId && { customerId }),
        ...(routeId && { routeId })
      });

      const response = await fetch(`/api/visit-history?${params}`);
      if (!response.ok) throw new Error('Failed to fetch visit history');
      
      const data = await response.json();
      const visits = data.data || [];

      // Calculate stats
      const totalVisits = visits.length;
      const successfulVisits = visits.filter((v: VisitHistoryWithRelations) => v.success).length;
      const totalPayments = visits.reduce((sum: number, v: VisitHistoryWithRelations) => 
        sum + (v.paymentCollected || 0), 0);
      const avgDuration = visits.filter((v: VisitHistoryWithRelations) => v.duration)
        .reduce((sum: number, v: VisitHistoryWithRelations, _, arr) => 
          sum + (v.duration || 0) / arr.length, 0);
      
      const visitsByType = visits.reduce((acc: Record<VisitType, number>, v: VisitHistoryWithRelations) => {
        acc[v.visitType] = (acc[v.visitType] || 0) + 1;
        return acc;
      }, {} as Record<VisitType, number>);

      setStats({
        totalVisits,
        successfulVisits,
        totalPayments,
        avgDuration,
        visitsByType
      });
    } catch (err) {
      console.error('Error fetching visit stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="h-16 bg-gray-300 rounded-lg"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="text-2xl font-bold text-gray-900">{stats.totalVisits}</div>
        <div className="text-sm text-gray-600">Toplam Ziyaret</div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="text-2xl font-bold text-green-600">{stats.successfulVisits}</div>
        <div className="text-sm text-gray-600">Başarılı Ziyaret</div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="text-2xl font-bold text-blue-600">
          ₺{stats.totalPayments.toLocaleString('tr-TR')}
        </div>
        <div className="text-sm text-gray-600">Toplam Tahsilat</div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="text-2xl font-bold text-purple-600">
          {Math.round(stats.avgDuration)}dk
        </div>
        <div className="text-sm text-gray-600">Ortalama Süre</div>
      </div>
    </div>
  );
}