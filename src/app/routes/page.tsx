'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { RouteWithStops } from '@/lib/types';
import { RouteCard } from '@/components/routes/RouteCard';
import { RouteCardSkeleton } from '@/components/ui/SkeletonLoader';
import { Stagger, FadeIn } from '@/components/ui/Animations';
import { useToast } from '@/components/ui/Toast';

export default function RoutesPage() {
  const [routes, setRoutes] = useState<RouteWithStops[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'DRAFT' | 'ACTIVE' | 'COMPLETED'>('all');
  const { showSuccess, showError } = useToast();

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
        showSuccess('Rota başarıyla silindi');
      } else {
        const data = await response.json();
        showError('Rota silinemedi: ' + data.error);
      }
    } catch (error) {
      console.error('Error deleting route:', error);
      showError('Rota silinirken hata oluştu');
    }
  }, [showSuccess, showError]);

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
    <div className="container mx-auto px-4 py-6 sm:py-8">
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Rotalar</h1>
            <p className="text-gray-600 text-sm sm:text-base">
              Tüm rotalarınızı yönetin ve takip edin
            </p>
          </div>
          <Link
            href="/routes/new"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 button-press focus-ring"
          >
            <svg className="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Yeni Rota Oluştur
          </Link>
        </div>
      </FadeIn>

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
        <FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <RouteCardSkeleton key={i} />
            ))}
          </div>
        </FadeIn>
      ) : (
        <>
          {filteredRoutes.length === 0 ? (
            <FadeIn>
              <div className="text-center py-16">
                <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {filter === 'all' 
                    ? 'Henüz rota oluşturulmamış' 
                    : `${filter === 'DRAFT' ? 'Taslak' : filter === 'ACTIVE' ? 'Aktif' : 'Tamamlanan'} rota bulunmuyor`
                  }
                </h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  {filter === 'all' 
                    ? 'İlk rotanızı oluşturarak müşteri ziyaretlerinizi optimize etmeye başlayın.' 
                    : 'Bu kategoride henüz bir rota bulunmuyor.'
                  }
                </p>
                <Link
                  href="/routes/new"
                  className="inline-flex items-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 button-press focus-ring"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  {filter === 'all' ? 'İlk Rotanızı Oluşturun' : 'Yeni Rota Oluştur'}
                </Link>
              </div>
            </FadeIn>
          ) : (
            <Stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={100}>
              {filteredRoutes.map((route) => (
                <RouteCard
                  key={route.id}
                  route={route}
                  onDelete={handleDelete}
                />
              ))}
            </Stagger>
          )}
        </>
      )}
    </div>
  );
}