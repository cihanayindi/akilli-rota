'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { CustomerWithStops } from '@/lib/types';
import { formatPhone, formatDistance, formatDuration } from '@/lib/utils';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

export default function CustomerDetailPage() {
  const params = useParams();
  const customerId = params.id as string;
  const [customer, setCustomer] = useState<CustomerWithStops | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCustomer();
  }, [customerId]);

  const fetchCustomer = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/customers/${customerId}`);
      const data = await response.json();
      
      if (response.ok) {
        setCustomer(data.customer);
      } else {
        setError(data.error || 'Müşteri bilgileri alınamadı');
      }
    } catch (error) {
      console.error('Error fetching customer:', error);
      setError('Müşteri bilgileri alınırken hata oluştu');
    } finally {
      setLoading(false);
    }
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

  if (error || !customer) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="text-red-600 text-lg mb-4">{error || 'Müşteri bulunamadı'}</div>
          <Link
            href="/customers"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Müşteri listesine dön
          </Link>
        </div>
      </div>
    );
  }

  const address = customer.address as { text: string; coordinates: { lat: number; lng: number }; method: string };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <div className="flex items-center mb-2">
            <Link
              href="/customers"
              className="text-gray-500 hover:text-gray-700 mr-3"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">{customer.companyName}</h1>
          </div>
          {customer.contactPerson && (
            <p className="text-gray-600">İletişim: {customer.contactPerson}</p>
          )}
        </div>
        
        <div className="flex space-x-3">
          <Link
            href={`/customers/${customer.id}/edit`}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
          >
            Düzenle
          </Link>
          <button
            onClick={() => window.history.back()}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-md font-medium transition-colors"
          >
            Geri
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info Card */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Müşteri Bilgileri</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Şirket Adı</label>
                <p className="text-gray-900">{customer.companyName}</p>
              </div>
              
              {customer.contactPerson && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">İletişim Kişisi</label>
                  <p className="text-gray-900">{customer.contactPerson}</p>
                </div>
              )}
              
              {customer.phone && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Telefon</label>
                  <p className="text-gray-900">{formatPhone(customer.phone)}</p>
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Kayıt Tarihi</label>
                <p className="text-gray-900">
                  {format(new Date(customer.createdAt), 'dd MMMM yyyy', { locale: tr })}
                </p>
              </div>
              
              {customer.notes && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-500 mb-1">Notlar</label>
                  <p className="text-gray-900">{customer.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Address Info Card */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Adres Bilgileri</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Adres</label>
                <p className="text-gray-900">{address?.text || 'Adres bilgisi yok'}</p>
              </div>
              
              {address?.coordinates && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Koordinatlar</label>
                  <p className="text-gray-900 font-mono text-sm">
                    {address.coordinates.lat.toFixed(6)}, {address.coordinates.lng.toFixed(6)}
                  </p>
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Giriş Yöntemi</label>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 capitalize">
                  {address?.method === 'manual' ? 'Manuel Giriş' :
                   address?.method === 'map' ? 'Harita' :
                   address?.method === 'location' ? 'GPS Konum' : 'Manuel'}
                </span>
              </div>

              {address?.coordinates && (
                <div className="pt-4">
                  <button
                    onClick={() => {
                      const url = `https://www.google.com/maps/dir/?api=1&destination=${address.coordinates.lat},${address.coordinates.lng}`;
                      window.open(url, '_blank');
                    }}
                    className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                    Google Maps'te Aç
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Route History */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Rota Geçmişi</h2>
            {customer.routeStops.length > 0 ? (
              <div className="space-y-3">
                {customer.routeStops.slice(0, 5).map((stop) => (
                  <div key={stop.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{stop.route.name || 'İsimsiz Rota'}</p>
                      <p className="text-sm text-gray-600">
                        {format(new Date(stop.route.createdAt), 'dd MMM yyyy', { locale: tr })}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        stop.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                        stop.status === 'SKIPPED' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {stop.status === 'COMPLETED' ? 'Tamamlandı' :
                         stop.status === 'SKIPPED' ? 'Atlandı' : 'Bekliyor'}
                      </span>
                      {stop.paymentCollected && (
                        <p className="text-sm text-gray-600 mt-1">
                          ₺{Number(stop.paymentCollected).toLocaleString('tr-TR')}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
                {customer.routeStops.length > 5 && (
                  <div className="text-center pt-2">
                    <span className="text-sm text-gray-500">
                      ve {customer.routeStops.length - 5} rota daha...
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-gray-500 mb-2">Henüz rota geçmişi yok</div>
                <Link
                  href="/routes/new"
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  İlk rotayı oluştur
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">İstatistikler</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Toplam Rota</span>
                <span className="font-medium">{customer.routeStops.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tamamlanan</span>
                <span className="font-medium text-green-600">
                  {customer.routeStops.filter(s => s.status === 'COMPLETED').length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Toplam Ödeme</span>
                <span className="font-medium">
                  ₺{customer.routeStops
                    .filter(s => s.paymentCollected)
                    .reduce((total, s) => total + Number(s.paymentCollected), 0)
                    .toLocaleString('tr-TR')}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Hızlı İşlemler</h3>
            <div className="space-y-3">
              <Link
                href={`/routes/new?customer=${customer.id}`}
                className="block w-full bg-blue-600 hover:bg-blue-700 text-white text-center py-2 px-4 rounded-md font-medium transition-colors"
              >
                Rotaya Ekle
              </Link>
              <Link
                href={`/customers/${customer.id}/edit`}
                className="block w-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-center py-2 px-4 rounded-md font-medium transition-colors"
              >
                Bilgileri Düzenle
              </Link>
              {address?.coordinates && (
                <button
                  onClick={() => {
                    const url = `https://www.google.com/maps/dir/?api=1&destination=${address.coordinates.lat},${address.coordinates.lng}`;
                    window.open(url, '_blank');
                  }}
                  className="block w-full bg-green-600 hover:bg-green-700 text-white text-center py-2 px-4 rounded-md font-medium transition-colors"
                >
                  Navigasyon Başlat
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}