'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { RouteWithStops } from '@/lib/types';
import { RouteCard } from '@/components/routes/RouteCard';
import { RouteCardSkeleton } from '@/components/ui/SkeletonLoader';

export default function RoutesPage() {
  const [routes, setRoutes] = useState<RouteWithStops[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'DRAFT' | 'ACTIVE' | 'COMPLETED'>('all');

  const fetchRoutes = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('status', filter);
      
      const response = await fetch(`/api/routes?${params}`);
      const data = await response.json();
      
      if (response.ok) {
        setRoutes(data.routes);
      } else {
        console.error('Failed to fetch routes:', data.error);
      }
    } catch (error) {
      console.error('Error fetching routes:', error);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  const handleDelete = useCallback(async (routeId: string) => {
    if (!confirm('Bu rotayı silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      const response = await fetch(`/api/routes/${routeId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setRoutes(prev => prev.filter(r => r.id !== routeId));
      } else {
        const data = await response.json();
        alert('Rota silinemedi: ' + data.error);
      }
    } catch (error) {
      console.error('Error deleting route:', error);
      alert('Rota silinirken hata oluştu');
    }
  }, []);

  // Memoize filter counts to avoid recalculation on every render
  const counts = useMemo(() => {
    const all = routes.length;
    const draft = routes.filter(r => r.status === 'DRAFT').length;
    const active = routes.filter(r => r.status === 'ACTIVE').length;
    const completed = routes.filter(r => r.status === 'COMPLETED').length;
    return { all, draft, active, completed };
  }, [routes]);

  // Memoize filtered routes
  const filteredRoutes = useMemo(() => {
    return filter === 'all' ? routes : routes.filter(r => r.status === filter);
  }, [routes, filter]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Rotalar</h1>
        <Link
          href="/routes/new"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
        >
          Yeni Rota Oluştur
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'all', label: 'Tümü', count: counts.all },
            { key: 'DRAFT', label: 'Taslak', count: counts.draft },
            { key: 'ACTIVE', label: 'Aktif', count: counts.active },
            { key: 'COMPLETED', label: 'Tamamlanan', count: counts.completed },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as 'all' | 'DRAFT' | 'ACTIVE' | 'COMPLETED')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                filter === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </nav>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <RouteCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          {filteredRoutes.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-500 text-lg mb-4">
                {filter === 'all' 
                  ? 'Henüz rota oluşturulmamış' 
                  : `${filter === 'DRAFT' ? 'Taslak' : filter === 'ACTIVE' ? 'Aktif' : 'Tamamlanan'} rota bulunmuyor`
                }
              </div>
              <Link
                href="/routes/new"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                İlk rotanızı oluşturun
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRoutes.map((route) => (
                <RouteCard
                  key={route.id}
                  route={route}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}